package com.hemanta.cartoonstudio

import android.app.AlertDialog
import android.content.ContentValues
import android.content.Intent
import android.net.ConnectivityManager
import android.net.Uri
import android.os.Bundle
import android.os.Environment
import android.provider.MediaStore
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.speech.tts.TextToSpeech
import android.text.InputType
import android.util.Base64
import android.Manifest
import android.content.pm.PackageManager
import android.media.MediaScannerConnection
import android.os.Build
import android.speech.tts.UtteranceProgressListener
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import java.io.File
import android.webkit.*
import android.widget.EditText
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.webkit.WebViewAssetLoader
import org.json.JSONArray
import org.json.JSONObject
import java.io.OutputStream
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyStore
import java.util.Locale
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec
import kotlin.concurrent.thread

class MainActivity : ComponentActivity() {
    private lateinit var web: WebView
    private var tts: TextToSpeech? = null
    private var files: ValueCallback<Array<Uri>>? = null
    private var out: OutputStream? = null
    private var video: Uri? = null
    private var name = ""
    private val prefs by lazy { getSharedPreferences("app", MODE_PRIVATE) }
    private val picker = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) {
        val clip = it.data?.clipData
        files?.onReceiveValue(if (it.resultCode == RESULT_OK && clip != null) Array(clip.itemCount) { i -> clip.getItemAt(i).uri }
            else WebChromeClient.FileChooserParams.parseResult(it.resultCode, it.data))
        files = null
    }

    private var legacy: File? = null
    private val storage = registerForActivityResult(ActivityResultContracts.RequestPermission()) {
        if (!it) toast("Permission ke bina video Gallery mein save nahi hoga.")
    }
    private val creator = registerForActivityResult(ActivityResultContracts.CreateDocument("application/octet-stream")) { uri ->
        if (uri != null) runCatching { out = contentResolver.openOutputStream(uri); web.evaluateJavascript("onDoc()", null) }
    }

    override fun onCreate(state: Bundle?) {
        super.onCreate(state)
        web = WebView(this)
        setContentView(web)
        WindowCompat.getInsetsController(window, web).let {
            it.hide(WindowInsetsCompat.Type.systemBars())
            it.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        }
        if (Build.VERSION.SDK_INT < 29 && checkSelfPermission(Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED)
            storage.launch(Manifest.permission.WRITE_EXTERNAL_STORAGE)
        web.settings.mediaPlaybackRequiresUserGesture = false
        tts = TextToSpeech(this) { if (it == TextToSpeech.SUCCESS) tts?.language = Locale("hi", "IN") }
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.allowFileAccess = false
        val loader = WebViewAssetLoader.Builder().addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this)).build()
        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(v: WebView, r: WebResourceRequest): WebResourceResponse? {
                val u = r.url
                val cdn = "/npm/three@0.170.0/"
                if (u.host == "cdn.jsdelivr.net" && u.path?.startsWith(cdn) == true) {
                    return WebResourceResponse("text/javascript", "utf-8", 200, "OK",
                        mapOf("Access-Control-Allow-Origin" to "*"), assets.open("vendor/three/" + u.path!!.removePrefix(cdn)))
                }
                if ((u.scheme == "https" || u.scheme == "http") && u.host != "appassets.androidplatform.net") {
                    return WebResourceResponse("text/plain", "utf-8", 403, "Blocked", emptyMap(), "".byteInputStream())
                }
                return loader.shouldInterceptRequest(u)
            }
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean {
                if (r.url.host == "appassets.androidplatform.net") return false
                runCatching { startActivity(Intent(Intent.ACTION_VIEW, r.url)) }
                return true
            }
        }
        web.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(v: WebView, cb: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                files?.onReceiveValue(null)
                files = cb
                picker.launch(Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.mode == FileChooserParams.MODE_OPEN_MULTIPLE))
                return true
            }
        }
        web.addJavascriptInterface(Bridge(), "Android")
        web.loadUrl("https://appassets.androidplatform.net/assets/index.html")
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (web.canGoBack()) web.goBack()
                else AlertDialog.Builder(this@MainActivity).setMessage("App band karein?")
                    .setPositiveButton("Haan") { _, _ -> finish() }.setNegativeButton("Nahi", null).show()
            }
        })
        if (!prefs.contains("key")) keyDialog()
    }

    override fun onPause() {
        tts?.stop()
        web.evaluateJavascript("window.speechSynthesis&&speechSynthesis.cancel();window.studio&&studio.recording&&studio.stopRecording()", null)
        super.onPause()
    }

    override fun onDestroy() { if (video != null || legacy != null) Bridge().saveAbort(); tts?.shutdown(); web.destroy(); super.onDestroy() }

    private fun secret(): SecretKey {
        val ks = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (ks.getKey("gemini", null) as SecretKey?)?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").run {
            init(KeyGenParameterSpec.Builder("gemini", KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).build())
            generateKey()
        }
    }
    private fun saveKey(k: String) {
        val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.ENCRYPT_MODE, secret()) }
        prefs.edit().putString("key", Base64.encodeToString(c.iv + c.doFinal(k.toByteArray()), Base64.NO_WRAP)).apply()
    }
    private fun readKey(): String? = runCatching {
        val b = Base64.decode(prefs.getString("key", null)!!, Base64.NO_WRAP)
        val c = Cipher.getInstance("AES/GCM/NoPadding").apply { init(Cipher.DECRYPT_MODE, secret(), GCMParameterSpec(128, b, 0, 12)) }
        String(c.doFinal(b, 12, b.size - 12))
    }.getOrNull()

    private fun toast(s: String) = runOnUiThread { Toast.makeText(this, s, Toast.LENGTH_LONG).show() }
    private fun input(title: String, value: String, type: Int, done: (String) -> Unit) {
        val e = EditText(this).apply { inputType = type; setText(value) }
        AlertDialog.Builder(this).setTitle(title).setView(e)
            .setPositiveButton("Save") { _, _ -> e.text.toString().trim().let { if (it.isNotEmpty()) done(it) } }
            .setNegativeButton("Baad mein", null).show()
    }
    private fun keyDialog() = input("Gemini API Key", "", InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_VARIATION_PASSWORD) { saveKey(it); toast("API key save ho gayi") }
    private fun model() = prefs.getString("model", "gemini-3.8-flash")!!
    private fun online() = getSystemService(ConnectivityManager::class.java).activeNetwork != null

    private fun settings() {
        val items = arrayOf("API key add / replace", "API key delete", "Gemini model", "Voice on/off", "Video quality & save location",
            "Internet / API status", "Clear temporary files", "Reset settings", "App info")
        AlertDialog.Builder(this).setTitle("Settings").setItems(items) { _, i ->
            when (i) {
                0 -> keyDialog()
                1 -> { prefs.edit().remove("key").apply(); toast("API key delete ho gayi") }
                2 -> input("Model", model(), InputType.TYPE_CLASS_TEXT) { prefs.edit().putString("model", it).apply() }
                3 -> { val on = !prefs.getBoolean("voice", true); prefs.edit().putBoolean("voice", on).apply(); if (!on) tts?.stop(); toast(if (on) "Voice on" else "Voice off") }
                4 -> toast("Quality: Record button ke paas. Save: Movies/3D Cartoon Studio/")
                5 -> toast("Internet: ${if (online()) "connected" else "offline"} | API key: ${if (readKey() != null) "saved" else "missing"}")
                6 -> { web.clearCache(true); cacheDir.listFiles()?.forEach { it.deleteRecursively() }; toast("Cache clear ho gaya") }
                7 -> { prefs.edit().remove("key").remove("model").remove("voice").apply(); web.evaluateJavascript("resetStudio()", null) }
                8 -> toast("3D Cartoon Studio 1.0. API key Keystore se encrypted hai, par rooted ya compromised phone par poori tarah secret nahi.")
            }
        }.show()
    }

    inner class Bridge {
        @JavascriptInterface fun openSettings() = runOnUiThread { settings() }
        @JavascriptInterface fun toast(s: String) { this@MainActivity.toast(s) }
        @JavascriptInterface fun speak(id: Int, s: String): Boolean {
            val engine = tts
            if (engine == null || !prefs.getBoolean("voice", true)) return false
            val file = File(cacheDir, "tts$id.wav")
            fun send(u: String, ok: Boolean) {
                val done = File(cacheDir, "tts${u.drop(1)}.wav")
                val data = if (ok) runCatching { Base64.encodeToString(done.readBytes(), Base64.NO_WRAP) }.getOrDefault("") else ""
                done.delete()
                runOnUiThread { web.evaluateJavascript("onTts(${u.drop(1)},'$data')", null) }
            }
            engine.setOnUtteranceProgressListener(object : UtteranceProgressListener() {
                override fun onStart(u: String) {}
                override fun onDone(u: String) = send(u, true)
                @Deprecated("Deprecated in Java") override fun onError(u: String) = send(u, false)
            })
            return engine.synthesizeToFile(s, null, file, "d$id") == TextToSpeech.SUCCESS
        }
        @JavascriptInterface fun createDoc(n: String) = runOnUiThread { creator.launch(n) }
        @JavascriptInterface fun docEnd(ok: Boolean) { runCatching { out?.close() }; this@MainActivity.toast(if (ok) "Model save ho gaya" else "Model save nahi hua") }
        @JavascriptInterface fun setPitch(p: Double) { tts?.setPitch(p.toFloat().coerceIn(0.5f, 2f)) }
        @JavascriptInterface fun stopSpeak() { tts?.stop() }

        @JavascriptInterface fun saveBegin(ext: String): Boolean = runCatching {
            File(cacheDir, "part.tmp").delete()
            val n = prefs.getInt("count", 0) + 1
            val type = if (ext == "mp4") "mp4" else "webm"
            name = "Cartoon_Video_%03d.%s".format(Locale.US, n, type)
            if (Build.VERSION.SDK_INT >= 29) {
                val values = ContentValues().apply {
                    put(MediaStore.Video.Media.DISPLAY_NAME, name)
                    put(MediaStore.Video.Media.MIME_TYPE, "video/$type")
                    put(MediaStore.Video.Media.RELATIVE_PATH, Environment.DIRECTORY_MOVIES + "/3D Cartoon Studio")
                    put(MediaStore.Video.Media.IS_PENDING, 1)
                }
                video = contentResolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
                out = contentResolver.openOutputStream(video!!)!!
            } else {
                @Suppress("DEPRECATION")
                val dir = File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MOVIES), "3D Cartoon Studio")
                dir.mkdirs()
                var i = n
                while (File(dir, name).exists()) name = "Cartoon_Video_%03d.%s".format(Locale.US, ++i, type)
                legacy = File(dir, name)
                out = legacy!!.outputStream()
            }
            prefs.edit().putInt("count", n).apply()
            true
        }.getOrDefault(false)
        @JavascriptInterface fun saveChunk(d: String): Boolean = runCatching { File(cacheDir, "part.tmp").appendBytes(Base64.decode(d, Base64.DEFAULT)); true }.getOrDefault(false)
        @JavascriptInterface fun saveEnd(): Boolean = runCatching {
            val part = File(cacheDir, "part.tmp")
            val fixed = File(cacheDir, "fixed.mp4")
            val source = if (name.endsWith(".mp4") && remux(part, fixed)) fixed else part
            source.inputStream().use { it.copyTo(out!!) }
            out!!.close()
            part.delete()
            fixed.delete()
            video?.let { contentResolver.update(it, ContentValues().apply { put(MediaStore.Video.Media.IS_PENDING, 0) }, null, null) }
            legacy?.let { MediaScannerConnection.scanFile(this@MainActivity, arrayOf(it.path), null, null) }
            video = null
            legacy = null
            this@MainActivity.toast("Gallery mein save ho gaya: $name")
            true
        }.getOrDefault(false)
        // MediaRecorder writes fragmented MP4; rewrite it with a normal header so Gallery sees the duration
        private fun remux(src: File, dst: File): Boolean = runCatching {
            val input = android.media.MediaExtractor()
            input.setDataSource(src.path)
            val muxer = android.media.MediaMuxer(dst.path, android.media.MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
            val tracks = IntArray(input.trackCount) { input.selectTrack(it); muxer.addTrack(input.getTrackFormat(it)) }
            muxer.start()
            val buffer = java.nio.ByteBuffer.allocate(8 * 1024 * 1024)
            val info = android.media.MediaCodec.BufferInfo()
            while (true) {
                val size = input.readSampleData(buffer, 0)
                if (size < 0) break
                val key = input.sampleFlags and android.media.MediaExtractor.SAMPLE_FLAG_SYNC != 0
                info.set(0, size, input.sampleTime, if (key) android.media.MediaCodec.BUFFER_FLAG_KEY_FRAME else 0)
                muxer.writeSampleData(tracks[input.sampleTrackIndex], buffer, info)
                input.advance()
            }
            muxer.stop()
            muxer.release()
            input.release()
            true
        }.getOrDefault(false)

        @JavascriptInterface fun saveAbort() {
            runCatching { out?.close(); video?.let { contentResolver.delete(it, null, null) }; legacy?.delete() }
            video = null
            legacy = null
        }

        private var attached: Pair<String, String>? = null
        @JavascriptInterface fun setAudio(data: String, mime: String) { attached = mime to data }

        @JavascriptInterface fun gemini(id: Int, prompt: String) {
            val audio = attached
            attached = null
            thread {
                var ok = false
                var responseText = ""
                var finalError = "Gemini ke sabhi models fail ho gaye."
                var successfulModel = ""

                try {
                    val key = readKey()
                    if (key == null) {
                        finalError = "Settings mein Gemini API key add karo."
                    } else if (!online()) {
                        finalError = "Internet connection nahi hai."
                    } else {
                        val primary = model().trim()
                        val models = listOf(
                            primary,
                            "gemini-3.5-flash-lite",
                            "gemini-3.5-flash"
                        ).filter { it.isNotBlank() }.distinct()

                        val body = JSONObject()
                            .put("contents", JSONArray().put(
                                JSONObject().put("parts", JSONArray().put(JSONObject().put("text", prompt)).also { parts ->
                                    audio?.let { parts.put(JSONObject().put("inline_data", JSONObject().put("mime_type", it.first).put("data", it.second))) }
                                })
                            ))
                            .put("generationConfig",
                                JSONObject().put("responseMimeType", "application/json")
                            ).toString()

                        var stopAll = false

                        for (candidate in models) {
                            if (ok || stopAll) break

                            val maxAttempts = if (candidate == primary) 2 else 1
                            var attempt = 0

                            while (attempt < maxAttempts && !ok && !stopAll) {
                                attempt++
                                var connection: HttpURLConnection? = null

                                try {
                                    connection = (URL(
                                        "https://generativelanguage.googleapis.com/v1beta/models/${Uri.encode(candidate)}:generateContent"
                                    ).openConnection() as HttpURLConnection).apply {
                                        requestMethod = "POST"
                                        connectTimeout = 15000
                                        readTimeout = 45000
                                        doOutput = true
                                        setRequestProperty("Content-Type", "application/json")
                                        setRequestProperty("x-goog-api-key", key)
                                    }

                                    connection.outputStream.use {
                                        it.write(body.toByteArray(Charsets.UTF_8))
                                    }

                                    val code = connection.responseCode

                                    if (code == 200) {
                                        val result = JSONObject(
                                            connection.inputStream.bufferedReader().use { it.readText() }
                                        )
                                        val candidates = result.optJSONArray("candidates")
                                        val parts = candidates?.optJSONObject(0)
                                            ?.optJSONObject("content")?.optJSONArray("parts")

                                        val answer = if (parts != null) {
                                            (0 until parts.length()).joinToString("") {
                                                parts.optJSONObject(it)?.optString("text", "").orEmpty()
                                            }
                                        } else ""

                                        if (answer.isNotBlank()) {
                                            responseText = answer
                                            successfulModel = candidate
                                            ok = true
                                        } else {
                                            finalError = "Gemini ne empty response diya. Doosra model try ho raha hai."
                                        }
                                    } else {
                                        val err = connection.errorStream
                                            ?.bufferedReader()?.use { it.readText() }.orEmpty()

                                        finalError = when (code) {
                                            400 -> "Gemini request invalid hai: $err"
                                            401, 403 -> "API key galat hai ya API permission nahi hai."
                                            404 -> "Model $candidate available nahi hai. Backup try ho raha hai."
                                            429 -> "Model quota/rate limit. Backup model try ho raha hai."
                                            500, 502, 503, 504 -> "Gemini server error $code. Retry/fallback try ho raha hai."
                                            else -> "Gemini error $code: $err"
                                        }

                                        if (code == 401 || code == 403 || code == 400) {
                                            stopAll = true
                                        }
                                    }
                                } catch (e: Exception) {
                                    finalError = when (e) {
                                        is java.net.SocketTimeoutException -> "Gemini response timeout."
                                        is java.net.UnknownHostException -> "Internet/DNS connection problem."
                                        else -> "Network error: ${e.javaClass.simpleName}"
                                    }
                                } finally {
                                    connection?.disconnect()
                                }

                                if (!ok && !stopAll && attempt < maxAttempts) {
                                    try {
                                        Thread.sleep(1200L * attempt)
                                    } catch (_: InterruptedException) {
                                        Thread.currentThread().interrupt()
                                        stopAll = true
                                    }
                                }
                            }
                        }

                        if (!ok && !stopAll) {
                            finalError += " Sabhi available models try kar liye."
                        }
                    }
                } catch (e: Exception) {
                    finalError = "AI error: ${e.javaClass.simpleName}"
                }

                if (ok) {
                    android.util.Log.i("GeminiFallback", "Success model: $successfulModel")
                }

                val output = if (ok) responseText else finalError
                runOnUiThread {
                    web.evaluateJavascript(
                        "window.onGemini($id,$ok,${JSONObject.quote(output)})",
                        null
                    )
                }
            }
        }
    }
}

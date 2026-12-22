from pathlib import Path

html_path = Path("index.html")
js_path = Path("js/main.js")

CLIENT_ID = "155339545430-bk24304fppv153s7hsdemnmcbns55dh2.apps.googleusercontent.com"

html = html_path.read_text()
js = js_path.read_text()

if "driveConnect" in html or "ensureDriveFolder" in js:
    raise SystemExit("Drive integration pehle se present hai. Duplicate patch nahi lagaya.")

gis = '<script src="https://accounts.google.com/gsi/client" async defer></script>\n'
if gis not in html:
    anchor = '<script type="importmap">'
    if anchor not in html:
        raise SystemExit("Import map nahi mila.")
    html = html.replace(anchor, gis + anchor, 1)

anchor = '          <p id="modelStatus" class="message">No external character loaded.</p>'

panel = """
          <div style="padding:12px;border:1px solid #456080;border-radius:12px;margin:12px 0">
            <h3>Google Drive Character Library</h3>
            <p>Save and reuse your GLB / GLTF characters.</p>
            <div class="row">
              <button id="driveConnect">Connect Google Drive</button>
              <button id="driveUpload" disabled>Save Character</button>
            </div>
            <div class="row">
              <button id="driveRefresh" disabled>Refresh Library</button>
              <button id="driveLoad" disabled>Load Selected</button>
              <button id="driveDelete" disabled>Delete</button>
            </div>
            <select id="driveCharacters" style="width:100%;margin-top:8px">
              <option value="">Connect Google Drive first</option>
            </select>
            <p id="driveStatus">Google Drive not connected.</p>
          </div>
"""

if anchor not in html:
    raise SystemExit("Character import status line nahi mili.")

html = html.replace(anchor, anchor + "\n" + panel, 1)

var_anchor = 'let importedRoot=null, importedMixer=null, importedClips=[], importedActive=false;'

if var_anchor not in js:
    raise SystemExit("JavaScript variables anchor nahi mila.")

js = js.replace(
    var_anchor,
    var_anchor + f'''
const GOOGLE_CLIENT_ID = "{CLIENT_ID}";
let driveAccessToken = null;
let driveFolderId = null;
let currentCharacterFile = null;
''',
    1
)

drive_code = r"""
// Google Drive Character Library
function driveStatus(message) {
  $("driveStatus").textContent = message;
}

function driveRequest(url, options = {}) {
  return fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: "Bearer " + driveAccessToken
    }
  });
}

function getDriveToken() {
  return new Promise((resolve, reject) => {
    if (!window.google?.accounts?.oauth2) {
      reject(new Error("Google sign-in library load nahi hui. Refresh karo."));
      return;
    }

    const client = google.accounts.oauth2.initTokenClient({
      client_id: GOOGLE_CLIENT_ID,
      scope: "https://www.googleapis.com/auth/drive.file",
      callback: response => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }

        driveAccessToken = response.access_token;
        $("driveUpload").disabled = !currentCharacterFile;
        $("driveRefresh").disabled = false;
        resolve(driveAccessToken);
      }
    });

    client.requestAccessToken({
      prompt: driveAccessToken ? "" : "consent"
    });
  });
}

async function ensureDriveFolder() {
  if (driveFolderId) return driveFolderId;

  const q = encodeURIComponent(
    "name='3D-Cartoon-Studio' and mimeType='application/vnd.google-apps.folder' and trashed=false"
  );

  const found = await driveRequest(
    "https://www.googleapis.com/drive/v3/files?q=" +
    q + "&fields=files(id,name)"
  );

  if (!found.ok) {
    throw new Error("Drive folder search failed: " + await found.text());
  }

  const data = await found.json();

  if (data.files?.length) {
    driveFolderId = data.files[0].id;
    return driveFolderId;
  }

  const made = await driveRequest(
    "https://www.googleapis.com/drive/v3/files?fields=id",
    {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        name: "3D-Cartoon-Studio",
        mimeType: "application/vnd.google-apps.folder"
      })
    }
  );

  if (!made.ok) {
    throw new Error("Drive folder create failed: " + await made.text());
  }

  driveFolderId = (await made.json()).id;
  return driveFolderId;
}

async function refreshDriveCharacters() {
  const folder = await ensureDriveFolder();

  const q = encodeURIComponent(
    "'" + folder + "' in parents and trashed=false"
  );

  const response = await driveRequest(
    "https://www.googleapis.com/drive/v3/files?q=" +
    q + "&fields=files(id,name,mimeType,size)&pageSize=100&orderBy=name"
  );

  if (!response.ok) {
    throw new Error("Library load failed: " + await response.text());
  }

  const data = await response.json();
  const select = $("driveCharacters");

  select.replaceChildren();

  if (!data.files?.length) {
    select.add(new Option("No saved characters yet", ""));
    $("driveLoad").disabled = true;
    $("driveDelete").disabled = true;
    return;
  }

  data.files.forEach(file => {
    select.add(new Option(file.name, file.id));
  });

  $("driveLoad").disabled = false;
  $("driveDelete").disabled = false;
}

async function uploadCharacterToDrive() {
  if (!driveAccessToken) await getDriveToken();

  if (!currentCharacterFile) {
    throw new Error("Pehle GLB/GLTF character import karo.");
  }

  const folder = await ensureDriveFolder();
  const file = currentCharacterFile;

  const metadata = {
    name: file.name,
    mimeType: file.type || "model/gltf-binary",
    parents: [folder]
  };

  const boundary = "----3DStudioBoundary";

  const body = new Blob([
    "--" + boundary + "\r\n" +
    "Content-Type: application/json; charset=UTF-8\r\n\r\n" +
    JSON.stringify(metadata) + "\r\n" +

    "--" + boundary + "\r\n" +
    "Content-Type: " + (file.type || "application/octet-stream") +
    "\r\n\r\n",

    file,

    "\r\n--" + boundary + "--"
  ]);

  const response = await driveRequest(
    "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name",
    {
      method: "POST",
      headers: {
        "Content-Type": "multipart/related; boundary=" + boundary
      },
      body
    }
  );

  if (!response.ok) {
    throw new Error("Upload failed: " + await response.text());
  }

  const saved = await response.json();

  await refreshDriveCharacters();

  driveStatus("Saved successfully: " + saved.name);
}

async function loadCharacterFromDrive() {
  const id = $("driveCharacters").value;

  if (!id) throw new Error("Character select karo.");

  const response = await driveRequest(
    "https://www.googleapis.com/drive/v3/files/" +
    encodeURIComponent(id) + "?alt=media"
  );

  if (!response.ok) {
    throw new Error("Download failed: " + await response.text());
  }

  const blob = await response.blob();

  const name =
    $("driveCharacters").selectedOptions[0]?.textContent ||
    "DriveCharacter.glb";

  const file = new File([blob], name, {
    type: name.toLowerCase().endsWith(".gltf")
      ? "model/gltf+json"
      : "model/gltf-binary"
  });

  importAnimeCharacter(file);
}

async function deleteDriveCharacter() {
  const id = $("driveCharacters").value;

  if (!id) throw new Error("Character select karo.");

  const response = await driveRequest(
    "https://www.googleapis.com/drive/v3/files/" +
    encodeURIComponent(id),
    {method: "DELETE"}
  );

  if (!response.ok && response.status !== 204) {
    throw new Error("Delete failed: " + await response.text());
  }

  await refreshDriveCharacters();
  driveStatus("Character deleted from Drive.");
}

function bindDriveButton(id, task) {
  $(id).addEventListener("click", async () => {
    try {
      driveStatus("Please wait...");
      await task();
    } catch (error) {
      console.error(error);
      driveStatus(error.message);
    }
  });
}

bindDriveButton("driveConnect", async () => {
  await getDriveToken();
  await refreshDriveCharacters();
  $("driveConnect").textContent = "Google Drive Connected";
  driveStatus("Drive connected successfully.");
});

bindDriveButton("driveUpload", uploadCharacterToDrive);

bindDriveButton("driveRefresh", async () => {
  await refreshDriveCharacters();
  driveStatus("Library refreshed.");
});

bindDriveButton("driveLoad", loadCharacterFromDrive);

bindDriveButton("driveDelete", async () => {
  if (!confirm("Selected character permanently delete karein?")) return;
  await deleteDriveCharacter();
});
"""

func_anchor = "function importAnimeCharacter(file){"

if func_anchor not in js:
    raise SystemExit("importAnimeCharacter function nahi mila.")

js = js.replace(func_anchor, drive_code + "\n" + func_anchor, 1)

import_anchor = "function importAnimeCharacter(file){\n if(!file)return;"

if import_anchor not in js:
    raise SystemExit("Importer start format match nahi hua.")

js = js.replace(
    import_anchor,
    import_anchor + """
 currentCharacterFile = file;
 $("driveUpload").disabled = !driveAccessToken;
""",
    1
)

html_path.write_text(html)
js_path.write_text(js)

print("Google Drive patch successfully applied.")

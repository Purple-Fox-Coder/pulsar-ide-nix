const { AutoLanguageClient } =
  require("@savetheclocktower/atom-languageclient");

const g_packageName = require("../package.json").name ?? "pulsar-ide-nix";
const g_childProcess = require("child_process");

function openConfig() {
  atom.workspace.open(`atom://config/packages/${g_packageName}`);
}

class NixLanguageClient extends AutoLanguageClient {
  constructor () {
    atom.config.set("core.debugLSP", true);
    super();
  }

  getGrammarScopes() {
    return ["source.nix"];
  }

  getLanguageName() {
    return "Nix";
  }

  getPackageName() {
    return g_packageName;
  }

  getServerName() {
    return "nixd";
  }

  startServerProcess(p_projectPath) {
    const l_childProcess = g_childProcess.spawn(
      atom.config.get(`${g_packageName}.p_nixdLocation`),
      [],
      {
        cwd: p_projectPath
      }
    )

    l_childProcess.on("error", p_error => {
      console.error(p_error);
      atom.notifications.addError(
        "Unable to start Nixd!",
        {
          dismissable: true,
          buttons: [
            {
              text: "Open package settings.",
              onDidClick: openConfig
            }
          ],
          description: "This may occur if you don't have `Nixd` installed or if it is not in your PATH.\n\nYou may find helpful information in the package README."
        }
      )
    })

    return l_childProcess;
  }
}

module.exports = new NixLanguageClient();

module.exports.config = {
  p_nixdLocation: {
    type: "string",
    title: "Path to Nixd",
    description: "Specify the location to Nixd if it isn't in your path, make sure to include the full path to the Nixd binary.  If it is in your path, no change is needed.",
    default: "nixd",
    order: 1
  }
}

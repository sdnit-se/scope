using Workerd = import "/workerd/workerd.capnp";
const config :Workerd.Config = (
  services = [ (name = "main", worker = .scope), (name = "disk", disk = (path = ".data", writable = true)),
    # For the trial, whose world outside is on the same machine.
    (name = "internet", network = (allow = ["public", "private"])) ],
  sockets = [ (name = "http", address = "127.0.0.1:8790", http = (), service = "main") ],
);
const scope :Workerd.Worker = (
  modules = [ (name = "rim.js", esModule = embed "rim.js"), (name = "near.js", esModule = embed "near.js"), (name = "run.js", esModule = embed "run.js"), (name = "scope.wasm", wasm = embed "scope.wasm") ],
  compatibilityDate = "2026-12-01",
  durableObjectNamespaces = [ (className = "Company", uniqueKey = "company", enableSql = true) ],
  durableObjectStorage = (localDisk = "disk"),
  bindings = [ (name = "COMPANY", durableObjectNamespace = "Company"), (name = "SCOPE_SECRET", text = "a word that keeps nothing secret here"), (name = "SCOPE_ADDRESS", text = "http://localhost"),
    (name = "LOADER", workerLoader = (id = "programs")), (name = "SCOPE_RUNS", text = "yes") ],
);

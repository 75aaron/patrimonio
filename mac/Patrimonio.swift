import Cocoa
import UniformTypeIdentifiers
import WebKit

/// Ventana nativa que sirve el juego desde dentro de la propia app. No abre puertos ni se conecta a internet.
let esquema = "patrimonio"
#if PRUEBA
let carpeta = "Patrimonio-prueba"
#else
let carpeta = "Patrimonio"
#endif

final class Ficheros: NSObject, WKURLSchemeHandler {
  let raiz = Bundle.main.resourceURL!.appendingPathComponent("juego", isDirectory: true).standardizedFileURL
  let tipos = ["html": "text/html; charset=utf-8", "js": "text/javascript; charset=utf-8", "css": "text/css; charset=utf-8", "json": "application/json", "png": "image/png", "jpg": "image/jpeg", "woff2": "font/woff2", "woff": "font/woff", "svg": "image/svg+xml", "bin": "application/octet-stream"]
  func webView(_ w: WKWebView, start t: any WKURLSchemeTask) {
    let url = t.request.url!, ruta = url.path.isEmpty || url.path == "/" ? "/index.html" : url.path
    let f = raiz.appendingPathComponent(String(ruta.dropFirst())).standardizedFileURL
    guard f.path.hasPrefix(raiz.path + "/"), let d = try? Data(contentsOf: f) else {
      t.didReceive(HTTPURLResponse(url: url, statusCode: 404, httpVersion: "HTTP/1.1", headerFields: nil)!); t.didFinish(); return
    }
    t.didReceive(HTTPURLResponse(url: url, statusCode: 200, httpVersion: "HTTP/1.1", headerFields: ["Content-Type": tipos[f.pathExtension.lowercased()] ?? "application/octet-stream", "Content-Length": String(d.count), "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store"])!)
    t.didReceive(d); t.didFinish()
  }
  func webView(_ w: WKWebView, stop t: any WKURLSchemeTask) {}
}

/// Guarda cada partida en un archivo en Application Support, con copia de la versión anterior.
final class Partidas: NSObject, WKScriptMessageHandlerWithReply {
  let dir: URL = { let d = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent(carpeta, isDirectory: true); try? FileManager.default.createDirectory(at: d, withIntermediateDirectories: true); return d }()
  func userContentController(_ c: WKUserContentController, didReceive m: WKScriptMessage, replyHandler r: @escaping @MainActor @Sendable (Any?, String?) -> Void) {
    guard m.frameInfo.isMainFrame, m.frameInfo.securityOrigin.protocol == esquema, let b = m.body as? [String: Any], let op = b["op"] as? String, let k = b["k"] as? String,
      !k.isEmpty, k.count < 80, k.allSatisfy({ $0.isASCII && ($0.isLetter || $0.isNumber || $0 == "-" || $0 == "_") }) else { r(nil, "Petición no válida"); return }
    let f = dir.appendingPathComponent(k + ".json"), copia = dir.appendingPathComponent(k + ".anterior.json"), fm = FileManager.default
    switch op {
    case "lee": r((try? String(contentsOf: f, encoding: .utf8)) ?? (try? String(contentsOf: copia, encoding: .utf8)) ?? NSNull(), nil)
    case "escribe":
      guard let v = b["v"] as? String else { r(nil, "Falta el contenido"); return }
      do { if fm.fileExists(atPath: f.path) { try? fm.removeItem(at: copia); try? fm.copyItem(at: f, to: copia) }; try v.write(to: f, atomically: true, encoding: .utf8); r(true, nil) } catch { r(nil, error.localizedDescription) }
    case "saca":
      guard let v = b["v"] as? String, let n = b["n"] as? String, let w = m.webView?.window else { r(nil, "Falta el contenido"); return }
      let p = NSSavePanel(); p.nameFieldStringValue = String(n.replacingOccurrences(of: "/", with: "-").prefix(90)); p.allowedContentTypes = [.json]; p.directoryURL = fm.urls(for: .desktopDirectory, in: .userDomainMask).first
      p.beginSheetModal(for: w) { x in guard x == .OK, let u = p.url else { r(false, nil); return }; do { try v.write(to: u, atomically: true, encoding: .utf8); r(true, nil) } catch { r(nil, error.localizedDescription) } }
    case "borra": try? fm.removeItem(at: f); try? fm.removeItem(at: copia); r(true, nil)
    default: r(nil, "Petición no válida")
    }
  }
}

@MainActor final class App: NSObject, NSApplicationDelegate, WKNavigationDelegate, WKUIDelegate, NSWindowDelegate {
  var ventana: NSWindow!, web: WKWebView!; let ficheros = Ficheros(), partidas = Partidas(); var caidas = 0
  func applicationDidFinishLaunching(_ n: Notification) {
    let c = WKWebViewConfiguration(); c.setURLSchemeHandler(ficheros, forURLScheme: esquema); c.userContentController.addScriptMessageHandler(partidas, contentWorld: .page, name: "partidas"); c.suppressesIncrementalRendering = true
    web = WKWebView(frame: .zero, configuration: c); web.navigationDelegate = self; web.uiDelegate = self; web.allowsMagnification = false; web.underPageBackgroundColor = NSColor(red: 0.84, green: 0.835, blue: 0.81, alpha: 1)
    if ProcessInfo.processInfo.environment["PATRIMONIO_INSPECTOR"] == "1" { web.isInspectable = true }
    let v = NSScreen.main?.visibleFrame ?? NSRect(x: 0, y: 0, width: 1440, height: 860)
    ventana = NSWindow(contentRect: NSRect(x: 0, y: 0, width: min(1440, v.width - 40), height: min(900, v.height - 60)), styleMask: [.titled, .closable, .miniaturizable, .resizable], backing: .buffered, defer: false)
    ventana.title = "Patrimonio"; ventana.minSize = NSSize(width: 1080, height: 680); ventana.contentView = web; ventana.center(); ventana.setFrameAutosaveName("principal"); ventana.collectionBehavior = [.fullScreenPrimary]; ventana.delegate = self; ventana.isReleasedWhenClosed = false
    #if PRUEBA
    let t = (ProcessInfo.processInfo.environment["TAMANO"] ?? "1080x680").split(separator: "x").compactMap { Double($0) }; if t.count == 2 { ventana.setContentSize(NSSize(width: t[0], height: t[1])) }
    #endif
    ventana.makeKeyAndOrderFront(nil); ventana.makeFirstResponder(web); NSApp.activate(ignoringOtherApps: true); abre()
  }
  func abre() { web.load(URLRequest(url: URL(string: esquema + "://juego/index.html")!)) }
  func applicationShouldTerminateAfterLastWindowClosed(_ s: NSApplication) -> Bool { true }
  func applicationShouldTerminate(_ s: NSApplication) -> NSApplication.TerminateReply {
    var hecho = false; let fin = { if !hecho { hecho = true; s.reply(toApplicationShouldTerminate: true) } }
    web.callAsyncJavaScript("if (window.guardaYa) await window.guardaYa()", in: nil, in: .page) { _ in fin() }
    DispatchQueue.main.asyncAfter(deadline: .now() + 2) { fin() }; return .terminateLater
  }
  func webView(_ w: WKWebView, decidePolicyFor a: WKNavigationAction, decisionHandler d: @escaping @MainActor @Sendable (WKNavigationActionPolicy) -> Void) {
    guard let u = a.request.url else { d(.cancel); return }; if u.scheme == esquema { d(.allow); return }
    if a.navigationType == .linkActivated, u.scheme == "https" { NSWorkspace.shared.open(u) }; d(.cancel)
  }
  func webView(_ w: WKWebView, createWebViewWith c: WKWebViewConfiguration, for a: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? { if let u = a.request.url, u.scheme == "https" { NSWorkspace.shared.open(u) }; return nil }
  func webView(_ w: WKWebView, runOpenPanelWith q: WKOpenPanelParameters, initiatedByFrame f: WKFrameInfo, completionHandler h: @escaping @MainActor @Sendable ([URL]?) -> Void) {
    let p = NSOpenPanel(); p.allowedContentTypes = [.json]; p.allowsMultipleSelection = false; p.beginSheetModal(for: ventana) { x in h(x == .OK ? p.urls : nil) }
  }
  #if PRUEBA
  /// Solo en la compilación de prueba: ejecuta pasos escritos en un archivo y guarda capturas.
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    let a = CommandLine.arguments; guard a.count > 2, let t = try? String(contentsOfFile: a[1], encoding: .utf8) else { return }
    let pasos = t.components(separatedBy: "\n//---\n")
    func paso(_ i: Int) {
      if i >= pasos.count { NSApp.terminate(nil); return }
      w.callAsyncJavaScript(pasos[i], in: nil, in: .page) { r in
        switch r { case .success(let v): print("paso \(i):", v); case .failure(let e): print("paso \(i) FALLO:", (e as NSError).userInfo) }; fflush(stdout)
        w.takeSnapshot(with: nil) { img, _ in
          if let d = img?.tiffRepresentation, let b = NSBitmapImageRep(data: d)?.representation(using: .jpeg, properties: [.compressionFactor: 0.8]) { try? b.write(to: URL(fileURLWithPath: a[2] + "/mac-\(i).jpg")) }
          paso(i + 1)
        }
      }
    }
    paso(0)
  }
  #endif
  func webViewWebContentProcessDidTerminate(_ w: WKWebView) { caidas += 1; if caidas < 4 { abre() } }
}

@MainActor func menu() -> NSMenu {
  let m = NSMenu(); func grupo(_ t: String, _ l: [(String, Selector?, String, NSEvent.ModifierFlags)]) { let i = NSMenuItem(), s = NSMenu(title: t); for (n, a, k, f) in l { if n == "-" { s.addItem(.separator()) } else { let x = NSMenuItem(title: n, action: a, keyEquivalent: k); x.keyEquivalentModifierMask = f; s.addItem(x) } }; i.submenu = s; m.addItem(i) }
  grupo("Patrimonio", [("Acerca de Patrimonio", #selector(NSApplication.orderFrontStandardAboutPanel(_:)), "", []), ("-", nil, "", []), ("Ocultar Patrimonio", #selector(NSApplication.hide(_:)), "h", .command), ("-", nil, "", []), ("Salir de Patrimonio", #selector(NSApplication.terminate(_:)), "q", .command)])
  grupo("Edición", [("Deshacer", Selector(("undo:")), "z", .command), ("Rehacer", Selector(("redo:")), "z", [.command, .shift]), ("-", nil, "", []), ("Cortar", #selector(NSText.cut(_:)), "x", .command), ("Copiar", #selector(NSText.copy(_:)), "c", .command), ("Pegar", #selector(NSText.paste(_:)), "v", .command), ("Seleccionar todo", #selector(NSText.selectAll(_:)), "a", .command)])
  grupo("Ventana", [("Pantalla completa", #selector(NSWindow.toggleFullScreen(_:)), "f", [.command, .control]), ("Minimizar", #selector(NSWindow.performMiniaturize(_:)), "m", .command), ("Cerrar", #selector(NSWindow.performClose(_:)), "w", .command)])
  return m
}

MainActor.assumeIsolated { let app = NSApplication.shared, delegado = App(); app.setActivationPolicy(.regular); app.mainMenu = menu(); app.delegate = delegado; withExtendedLifetime(delegado) { app.run() } }

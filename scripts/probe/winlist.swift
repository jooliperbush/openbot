import CoreGraphics
import Foundation
let args = CommandLine.arguments
func windows() -> [[String: Any]] { CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]] }
func text(_ value: Any) -> String { String(data: try! JSONSerialization.data(withJSONObject: value), encoding: .utf8)! }
func item(_ w: [String: Any], _ z: Int) -> [String: Any] {
  let b = w["kCGWindowBounds"] as! [String: Any]
  return ["id": w["kCGWindowNumber"]!, "z": z, "layer": w["kCGWindowLayer"]!, "alpha": w["kCGWindowAlpha"]!, "name": (w["kCGWindowName"] as? String) ?? "", "owner": (w["kCGWindowOwnerName"] as? String) ?? "", "x": b["X"]!, "y": b["Y"]!, "w": b["Width"]!, "h": b["Height"]!]
}
if args[1] == "mode" {
  let display = CGMainDisplayID()
  let current = CGDisplayCopyDisplayMode(display)!
  let modes = CGDisplayCopyAllDisplayModes(display, nil) as! [CGDisplayMode]
  if let other = modes.first(where: { $0.width != current.width && $0.width >= 800 }) {
    CGDisplaySetDisplayMode(display, other, nil); usleep(700_000); CGDisplaySetDisplayMode(display, current, nil)
    print("{\"from\":\(current.width),\"to\":\(other.width)}")
  } else { print("{\"modes\":\(modes.count)}") }
} else if args[1] == "sample" {
  let pid = Int(args[2])!, end = Date().addingTimeInterval(Double(args[3])! / 1000), start = Date()
  var seen: [Int: [String: Any]] = [:]
  while Date() < end {
    for (z, w) in windows().enumerated() where (w["kCGWindowOwnerPID"] as? Int) == pid || (w["kCGWindowOwnerName"] as? String) == "Dock" || (w["kCGWindowOwnerName"] as? String) == "WindowManager" {
      let id = w["kCGWindowNumber"] as! Int, now = Int(Date().timeIntervalSince(start) * 1000)
      var entry = seen[id] ?? item(w, z)
      if seen[id] == nil { entry["from"] = now }
      entry["to"] = now
      let next = item(w, z)
      if (next["h"] as! NSNumber).doubleValue > (entry["h"] as! NSNumber).doubleValue { entry["h"] = next["h"]; entry["w"] = next["w"]; entry["y"] = next["y"] }
      seen[id] = entry
    }
    usleep(25_000)
  }
  print(text(Array(seen.values)))
} else {
  let pid = Int(args[1])!
  print(text(windows().enumerated().filter { ($0.element["kCGWindowOwnerPID"] as? Int) == pid }.map { item($0.element, $0.offset) }))
}

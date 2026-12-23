import CoreGraphics
import Foundation
let pid = Int(CommandLine.arguments[1])!
let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]]
var out: [[String: Any]] = []
for (z, w) in list.enumerated() where (w["kCGWindowOwnerPID"] as? Int) == pid {
  let b = w["kCGWindowBounds"] as! [String: Any]
  out.append(["id": w["kCGWindowNumber"]!, "z": z, "layer": w["kCGWindowLayer"]!, "alpha": w["kCGWindowAlpha"]!, "name": (w["kCGWindowName"] as? String) ?? "", "x": b["X"]!, "y": b["Y"]!, "w": b["Width"]!, "h": b["Height"]!])
}
print(String(data: try! JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)

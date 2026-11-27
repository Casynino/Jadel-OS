// Removes the background from product photos with Apple's on-device subject mask.
import Foundation
import Vision
import CoreImage

let out = URL(fileURLWithPath: CommandLine.arguments[1])
let ctx = CIContext()
for path in CommandLine.arguments.dropFirst(2) {
  let url = URL(fileURLWithPath: path)
  guard let img = CIImage(contentsOf: url, options: [.applyOrientationProperty: true]) else { print("skip", path); continue }
  let req = VNGenerateForegroundInstanceMaskRequest()
  let handler = VNImageRequestHandler(ciImage: img)
  do {
    try handler.perform([req])
    guard let r = req.results?.first else { print("none", url.lastPathComponent); continue }
    let buf = try r.generateMaskedImage(ofInstances: r.allInstances, from: handler, croppedToInstancesExtent: true)
    let res = CIImage(cvPixelBuffer: buf)
    let dest = out.appendingPathComponent(url.deletingPathExtension().lastPathComponent + ".png")
    try ctx.writePNGRepresentation(of: res, to: dest, format: .RGBA8, colorSpace: CGColorSpace(name: CGColorSpace.sRGB)!)
    print("ok", url.lastPathComponent, Int(res.extent.width), Int(res.extent.height))
  } catch { print("err", url.lastPathComponent, error.localizedDescription) }
}

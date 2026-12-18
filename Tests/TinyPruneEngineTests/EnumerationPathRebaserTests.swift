import Testing
import Foundation
@testable import TinyPruneEngine

@Suite struct EnumerationPathRebaserTests {
    @Test func enumeratedChildrenKeepTheLexicalScopePrefixThroughASymlinkedAncestor() throws {
        let fileManager = FileManager.default
        let base = fileManager.temporaryDirectory.appendingPathComponent("rebaser-\(UUID().uuidString)", isDirectory: true)
        defer { try? fileManager.removeItem(at: base) }
        let real = base.appendingPathComponent("real/inner", isDirectory: true)
        try fileManager.createDirectory(at: real.appendingPathComponent("sub"), withIntermediateDirectories: true)
        fileManager.createFile(atPath: real.appendingPathComponent("sub/file.txt").path, contents: Data())
        let alias = base.appendingPathComponent("alias")
        try fileManager.createSymbolicLink(at: alias, withDestinationURL: base.appendingPathComponent("real"))

        let scope = alias.appendingPathComponent("inner").path
        let rebaser = EnumerationPathRebaser(scopePath: scope)
        let enumerator = try #require(fileManager.enumerator(at: URL(fileURLWithPath: scope, isDirectory: true), includingPropertiesForKeys: nil))
        var paths: [String] = []
        while let child = enumerator.nextObject() as? URL { paths.append(rebaser.path(for: child)) }

        #expect(Set(paths) == [scope + "/sub", scope + "/sub/file.txt"])
        #expect(rebaser.path(for: URL(fileURLWithPath: "/elsewhere/x")) == "/elsewhere/x")
    }
}

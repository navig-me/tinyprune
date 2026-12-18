import Foundation

/// `FileManager.enumerator` may report children under the resolved form of the folder it was given (for example
/// `/private/var/...` for `/var/...`), depending on the OS. Paths in rules, roots, Keeps and the index are
/// lexical, so every enumerated URL is mapped back onto the lexical scope path before it is compared or stored.
public struct EnumerationPathRebaser: Sendable {
    private let scopePath: String
    private let resolvedPath: String?

    /// `scopePath` must already be lexically normalized (see `RuleScope.normalized`).
    public init(scopePath: String) {
        self.scopePath = scopePath
        var buffer = [CChar](repeating: 0, count: Int(PATH_MAX))
        if realpath(scopePath, &buffer) != nil {
            let resolved = String(cString: buffer)
            resolvedPath = resolved == scopePath ? nil : resolved
        } else {
            resolvedPath = nil
        }
    }

    /// Lexical path for an enumerated or reported URL; unrelated paths are returned unchanged.
    public func path(for url: URL) -> String {
        let reported = url.path
        guard let resolvedPath else { return reported }
        if reported == resolvedPath { return scopePath }
        guard reported.hasPrefix(resolvedPath + "/") else { return reported }
        return scopePath + reported.dropFirst(resolvedPath.count)
    }
}

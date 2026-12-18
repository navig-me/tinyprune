import SwiftUI
import TinyPruneIPC

/// Counts only actual Active deadlines. An unknown measurement is never silently treated as zero.
@MainActor
package struct ScheduledLedgerEstimate {
    package let items: Int
    package let bytes: Int64?
    package let pending: Bool
    package let partial: Bool

    package init(items candidates: [AgentUpcomingItem], sizes: [String: AgentViewModel.ItemSize], failures: Set<String> = []) {
        let active = candidates.filter { $0.explanation.disposition == .active }
            .sorted { $0.explanation.scheduledAt < $1.explanation.scheduledAt }
        items = active.count
        let measured = active.compactMap { sizes[AgentViewModel.ledgerKey($0)] }
        bytes = active.isEmpty ? 0 : measured.isEmpty ? nil : measured.reduce(0) { $0 + $1.bytes }
        pending = active.prefix(100).contains { sizes[AgentViewModel.ledgerKey($0)] == nil && !failures.contains(AgentViewModel.ledgerKey($0)) }
        partial = active.count > measured.count || measured.contains(where: \.truncated)
    }

    package var sizeText: String {
        guard let bytes else { return pending ? "Measuring size" : "Size unavailable" }
        let formatted = ledgerBytes(bytes)
        return partial && items > 0 ? "At least \(formatted)" : formatted
    }
}

package func ledgerBytes(_ bytes: Int64) -> String {
    ByteCountFormatter.string(fromByteCount: bytes, countStyle: .file)
}

/// Shows the real value on first appearance. Only an increase that happens while the number is on screen animates;
/// counting up from zero on every visit made stored data look like it was still loading.
private struct LedgerNumber: View {
    let value: Int64
    var isSize = true
    @Environment(\.accessibilityReduceMotion) private var reduced
    @State private var displayed: Double

    init(value: Int64, isSize: Bool = true) {
        self.value = value
        self.isSize = isSize
        _displayed = State(initialValue: Double(value))
    }

    var body: some View {
        CountUp(value: displayed, bytes: isSize)
            .font(Typography.display(size: 38, relativeTo: .largeTitle))
            .onChange(of: value) { old, new in
                withAnimation(!reduced && new > old ? .easeOut(duration: 0.45) : nil) { displayed = Double(new) }
            }
            .accessibilityLabel(isSize ? ledgerBytes(value) : value.formatted())
    }
}

struct ReclaimLedger: View {
    @EnvironmentObject private var model: AgentViewModel
    @EnvironmentObject private var router: AppRouter
    @Environment(\.dynamicTypeSize) private var typeSize
    let overview: AgentOverviewSnapshot
    /// Observed directly so a measurement batch re-renders this panel and nothing else.
    @ObservedObject var store: LedgerSizeStore

    private var measurementID: [String] { model.activeUpcomingByDeadline.prefix(100).map(AgentViewModel.ledgerKey) }
    private var moving: Bool {
        guard let attempt = model.activity.filter({ $0.kind == .trashAttempted }).max(by: { $0.occurredAt < $1.occurredAt }) else { return false }
        return !model.activity.contains { ($0.kind == .movedToTrash || $0.kind == .trashFailed) && $0.identity == attempt.identity && $0.occurredAt >= attempt.occurredAt }
    }

    var body: some View {
        // Derived once per evaluation: the width-adaptive layout below instantiates each cell twice.
        let active = model.activeUpcomingByDeadline
        let cutoff = model.currentDate.addingTimeInterval(86_400)
        let soonEstimate = ScheduledLedgerEstimate(items: active.filter { $0.explanation.scheduledAt <= cutoff }, sizes: store.sizes, failures: store.failures)
        let scheduled = ScheduledLedgerEstimate(items: active, sizes: store.sizes, failures: store.failures)
        let isMoving = moving
        return VStack(alignment: .leading, spacing: 14) {
            ViewThatFits(in: .horizontal) {
                if !typeSize.isAccessibilitySize {
                    HStack(alignment: .top, spacing: 0) {
                        movedCell.frame(minWidth: 230, maxWidth: .infinity, alignment: .leading)
                        soonCell(soonEstimate, moving: isMoving).frame(minWidth: 195, maxWidth: .infinity, alignment: .leading)
                        scheduledCell(scheduled).frame(minWidth: 195, maxWidth: .infinity, alignment: .leading)
                    }
                }
                VStack(alignment: .leading, spacing: 20) {
                    movedCell
                    Divider()
                    soonCell(soonEstimate, moving: isMoving)
                    Divider()
                    scheduledCell(scheduled)
                }
            }
            Text("Space frees up when you empty the Trash.")
                .font(Typography.body(size: 11, relativeTo: .caption)).foregroundStyle(.secondary)
            if !overview.policy.rules.contains(where: { $0.state == .active }) {
                Button("Add an Active rule") { router.selection = .rules }
                    .buttonStyle(PruneLinkStyle()).font(.subheadline)
            }
        }
        .padding(20)
        .frame(maxWidth: .infinity, alignment: .leading)
        .pruneSurface()
        .task(id: measurementID) { await model.measureLedgerSizes() }
    }

    private var movedCell: some View {
        VStack(alignment: .leading, spacing: 7) {
            Text("Moved to Trash").font(Typography.body(size: 13, weight: .semibold)).foregroundStyle(PrunePalette.safe)
            if let summary = overview.reclaimed, summary.lifetimeItems > 0 {
                if summary.itemsWithKnownSize > 0 {
                    LedgerNumber(value: summary.lifetimeBytes)
                        .help(summary.itemsWithKnownSize < summary.lifetimeItems ? "Sizes are tracked only for items moved since this version." : "")
                }
                else { Text("Size not tracked").font(Typography.panelTitle).foregroundStyle(.secondary) }
                Text("\(summary.lifetimeItems.formatted()) items" + (summary.firstMovedAt.map { " since \($0.formatted(.dateTime.month(.abbreviated).day()))" } ?? ""))
                    .font(Typography.body(size: 13))
                sparkline(summary.days)
            } else if overview.reclaimed == nil {
                Text("History unavailable").font(Typography.panelTitle)
            } else {
                Text("Nothing moved yet").font(Typography.panelTitle)
            }
        }
        .padding(.trailing, 18)
        .padding(8)
        .accessibilityElement(children: .combine)
    }

    private func soonCell(_ soonEstimate: ScheduledLedgerEstimate, moving: Bool) -> some View {
        VStack(alignment: .leading, spacing: 7) {
            Text(model.unreadyRoots.isEmpty ? "Moving soon" : "Scheduled soon").font(Typography.body(size: 13, weight: .semibold))
            LedgerNumber(value: Int64(model.activeSoonCount), isSize: false)
            Text(moving ? "Moving now" : "in the next 24 hours").font(.subheadline).foregroundStyle(moving ? PrunePalette.plum : .secondary)
            sizeLine(soonEstimate)
        }
        .padding(8).padding(.trailing, 12)
        .accessibilityElement(children: .combine)
    }

    private func scheduledCell(_ scheduled: ScheduledLedgerEstimate) -> some View {
        VStack(alignment: .leading, spacing: 7) {
            Text("Scheduled").font(Typography.body(size: 13, weight: .semibold))
            LedgerNumber(value: Int64(model.activeCount), isSize: false)
            Text("under Active rules").font(.subheadline).foregroundStyle(.secondary)
            sizeLine(scheduled)
                .help("Size is measured from up to 100 sampled items.")
        }
        .padding(8)
        .accessibilityElement(children: .combine)
    }

    /// Always one line tall, so a measurement arriving never moves the content below it.
    @ViewBuilder private func sizeLine(_ estimate: ScheduledLedgerEstimate) -> some View {
        Group {
            if estimate.items == 0 {
                Color.clear
            } else if estimate.pending {
                RoundedRectangle(cornerRadius: PruneDesign.Radius.control)
                    .fill(PrunePalette.plum.opacity(0.08))
                    .frame(width: 100, height: 14)
                    .accessibilityLabel("Measuring size")
            } else {
                Text(estimate.sizeText).font(Typography.body(size: 13, weight: .semibold)).foregroundStyle(.secondary)
            }
        }
        .frame(minHeight: 18, alignment: .leading)
    }

    private func sparkline(_ days: [AgentReclaimedDay]) -> some View {
        let maximum = max(1, days.map(\.items).max() ?? 0)
        return HStack(alignment: .bottom, spacing: 4) {
            ForEach(Array(days.enumerated()), id: \.offset) { index, day in
                RoundedRectangle(cornerRadius: PruneDesign.Radius.control)
                    .fill(PrunePalette.plum.opacity(index == days.count - 1 ? 0.9 : 0.24))
                    .frame(width: 8, height: day.items == 0 ? 0 : max(3, 24 * CGFloat(day.items) / CGFloat(maximum)))
            }
        }
        .frame(height: 26, alignment: .bottom)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel("Last 14 days: \(days.reduce(0) { $0 + $1.items }) items moved to Trash; today \(days.last?.items ?? 0)")
    }
}

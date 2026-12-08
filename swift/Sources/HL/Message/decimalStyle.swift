import Foundation

func decimalStyle(_ locale: Locale) -> FloatingPointFormatStyle<Double> {
    FloatingPointFormatStyle(locale: locale).precision(.fractionLength(0...3)).rounded(rule: .toNearestOrAwayFromZero)
}

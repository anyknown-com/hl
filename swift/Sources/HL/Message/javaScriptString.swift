func javaScriptString(_ number: Double) -> String {
    guard number.isFinite else { return number.isNaN ? "NaN" : number < 0 ? "-Infinity" : "Infinity" }
    guard number != 0 else { return "0" }

    let (digits, point) = shortestDigits(number.magnitude)

    return (number < 0 ? "-" : "") + javaScriptLayout(digits, point: point)
}

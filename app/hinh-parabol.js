// PARABOL trên mặt phẳng toạ độ. Loại hình "toado" gọi vào đây khi "duong" có x bình phương, như {"ham": "2x^2", "nhan": "$~y = 2x^2$", "tai": 1}.
// Đường cong bậc hai vẽ được chính xác bằng một cung Bézier bậc hai, khỏi nối nhiều đoạn gãy.
export const laParabol = (ham) => /\^2/.test(ham);

// f: hàm số; X, Y: đổi sang toạ độ trên hình; [t, s]: khoảng x được vẽ; [duoi, tren]: khoảng y được vẽ. Trả về chuỗi "d" của thẻ path
export function netParabol(f, X, Y, [t, s], [duoi, tren]) {
  const c = f(0), a = (f(1) + f(-1)) / 2 - c, b = f(1) - a - c, dinh = -b / (2 * a), bien = a > 0 ? tren : duoi;
  const nua = Math.sqrt(Math.max(0, (bien - f(dinh)) / a));      // từ đỉnh sang hai bên tới khi chạm mép trên (hay mép dưới)
  const u = Math.max(t, dinh - nua), v = Math.min(s, dinh + nua);
  return `M${X(u)} ${Y(f(u))}Q${X((u + v) / 2)} ${Y(f(u) + (2 * a * u + b) * (v - u) / 2)} ${X(v)} ${Y(f(v))}`;
}

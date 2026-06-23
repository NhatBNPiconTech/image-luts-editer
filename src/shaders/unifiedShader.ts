import { Skia } from "@shopify/react-native-skia";

const unifiedShaderStr = `
  uniform shader inputImage;
  uniform shader lutImage;
  
  // Các thông số điều khiển cấu trúc LUT
  uniform float cellDim;  
  uniform float gridCols; 
  uniform float lutW;
  uniform float lutH;
  uniform float isHaldClut;
  
  // Các thông số tinh chỉnh màu sắc từ Sliders (JS truyền xuống)
  uniform float strength;   // Cường độ LUT: 0.0 (Gốc) -> 1.0 (Max LUT)
  uniform float brightness; // Độ sáng: -1.0 -> 1.0 (Mặc định: 0.0)
  uniform float contrast;   // Tương phản: 0.0 -> 2.0 (Mặc định: 1.0)
  uniform float saturation; // Bão hòa: 0.0 -> 2.0 (Mặc định: 1.0)

  // Hàm phụ trợ tính toán tọa độ Hald CLUT bản Fuji/Kodak
  float2 getHaldPos(float r, float g, float b, float N, float W) {
      float I = r + g * N + b * N * N;
      float y = floor(I / W);
      float x = I - y * W;
      return float2(x + 0.5, y + 0.5); 
  }

  half4 main(float2 xy) {
      half4 color = inputImage.eval(xy);
      
      float a = color.a;
      if (a < 0.0001) return color;
      
      // Khử alpha mờ (Un-premultiply) để tính toán màu gốc chính xác
      float r = clamp(color.r / a, 0.0, 1.0);
      float g = clamp(color.g / a, 0.0, 1.0);
      float b = clamp(color.b / a, 0.0, 1.0);
      
      half3 originalRGB = half3(r, g, b);
      half3 lutRGB;

      // --- TẦNG 1: GIẢI MÃ VÀ ÁP LUT MÀU ---
      if (isHaldClut > 0.5) {
          // Thuật toán Hald CLUT Nội suy 3 trục (Trilinear Interpolation) cho ảnh lớn
          float N = cellDim; 
          float Rf = r * (N - 1.0); float Gf = g * (N - 1.0); float Bf = b * (N - 1.0);
          float r0 = floor(Rf); float r1 = min(r0 + 1.0, N - 1.0); float fr = Rf - r0;
          float g0 = floor(Gf); float g1 = min(g0 + 1.0, N - 1.0); float fg = Gf - g0;
          float b0 = floor(Bf); float b1 = min(b0 + 1.0, N - 1.0); float fb = Bf - b0;

          half4 c000 = lutImage.eval(getHaldPos(r0, g0, b0, N, lutW));
          half4 c100 = lutImage.eval(getHaldPos(r1, g0, b0, N, lutW));
          half4 c010 = lutImage.eval(getHaldPos(r0, g1, b0, N, lutW));
          half4 c110 = lutImage.eval(getHaldPos(r1, g1, b0, N, lutW));
          half4 c001 = lutImage.eval(getHaldPos(r0, g0, b1, N, lutW));
          half4 c101 = lutImage.eval(getHaldPos(r1, g0, b1, N, lutW));
          half4 c011 = lutImage.eval(getHaldPos(r0, g1, b1, N, lutW));
          half4 c111 = lutImage.eval(getHaldPos(r1, g1, b1, N, lutW));

          half4 c00 = mix(c000, c100, fr); half4 c10 = mix(c010, c110, fr);
          half4 c01 = mix(c001, c101, fr); half4 c11 = mix(c011, c111, fr);
          half4 c0 = mix(c00, c10, fg);     half4 c1 = mix(c01, c11, fb);

          lutRGB = mix(c0, c1, fb).rgb;
      } else {
          // Thuật toán Standard Grid LUT 512x512
          float cellDimMinus1 = cellDim - 1.0;
          float bValue = b * cellDimMinus1;
          float cell1 = floor(bValue); float cell2 = min(cell1 + 1.0, cellDimMinus1); 
          float fractB = bValue - cell1;

          float cell1Y = floor(cell1 / gridCols); float cell1X = cell1 - (cell1Y * gridCols);
          float cell2Y = floor(cell2 / gridCols); float cell2X = cell2 - (cell2Y * gridCols);

          float rOffset = r * cellDimMinus1 + 0.5; float gOffset = g * cellDimMinus1 + 0.5;
          float2 pos1 = float2((cell1X * cellDim) + rOffset, (cell1Y * cellDim) + gOffset);
          float2 pos2 = float2((cell2X * cellDim) + rOffset, (cell2Y * cellDim) + gOffset);

          pos1 = clamp(pos1, float2(0.0), float2(lutW - 1.0, lutH - 1.0));
          pos2 = clamp(pos2, float2(0.0), float2(lutW - 1.0, lutH - 1.0));

          lutRGB = mix(lutImage.eval(pos1), lutImage.eval(pos2), fractB).rgb;
      }

      // Hòa trộn cường độ LUT dựa trên biến Strength
      half3 finalRGB = mix(originalRGB, lutRGB, strength);

      // --- TẦNG 2: TINH CHỈNH ĐỘ SÁNG (BRIGHTNESS) ---
      finalRGB += brightness;

      // --- TẦNG 3: TINH CHỈNH TƯƠNG PHẢN (CONTRAST) ---
      finalRGB = (finalRGB - 0.5) * contrast + 0.5;

      // --- TẦNG 4: TINH CHỈNH ĐỘ BÃO HÒA MÀU (SATURATION) ---
      // Dùng hệ số luminance chuẩn mắt người để tính sắc độ xám
      half luma = dot(finalRGB, half3(0.2126, 0.7152, 0.0722));
      finalRGB = mix(half3(luma), finalRGB, saturation);

      // Giới hạn dải màu an toàn chống cháy sáng hạt pixel
      finalRGB = clamp(finalRGB, 0.0, 1.0);

      // Đóng gói trả lại kèm Premultiplied Alpha cho Skia hiển thị mượt mà
      return half4(finalRGB * a, a);
  }
`;

// Khởi tạo Compile Shader hiệu năng cao
export const lutRuntimeEffect = Skia.RuntimeEffect.Make(unifiedShaderStr);

if (!lutRuntimeEffect) {
  throw new Error(
    "⚠️ Lỗi thiết kế: Không thể compile hệ thống Unified Shader!",
  );
}

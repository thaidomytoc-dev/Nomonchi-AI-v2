# Hướng dẫn đóng gói Nomonchi thành file Android `.APK`

Môi trường build trực tuyến không có sẵn Java JDK / Android SDK / Gradle nên không thể xuất trực tiếp file `.apk` tại đây. Dự án đã được chuẩn bị đầy đủ để bạn đóng gói chỉ trong vài bước:

## Cách 1: Tự động build APK miễn phí bằng GitHub Actions (Khuyên dùng)
1. Đẩy toàn bộ dự án lên một repository GitHub.
2. Vào tab **Actions** → chọn workflow **Build Android APK** → bấm **Run workflow** (hoặc tự chạy mỗi khi push lên nhánh `main`).
3. Khi hoàn tất, tải file **`nomonchi-debug-apk`** (`app-debug.apk`) ở mục **Artifacts** và cài trực tiếp lên điện thoại Android.

## Cách 2: Build trên máy tính có Android Studio
```bash
npm install
npm run build
npm install --no-save @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
```
Trong Android Studio, chọn **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Cách 3: Dùng ngay bản PWA (không cần xuất APK)
Mở ứng dụng trên Chrome Android → **Cài đặt → 6. Tải ứng dụng** (hoặc menu **⋮ → Cài đặt ứng dụng**) để cài đặt toàn màn hình và hỗ trợ ngoại tuyến.

# درگاه پرداخت سداد (بانک ملی)

نوع «سداد (بانک ملی)» در تنظیمات، درگاه‌های پرداخت. پیاده‌سازی بر پایه‌ی نمونه‌ی رسمی PSP سداد (WooCommerce) و API نسخه‌ی `VPG/api/v0`.

## مقادیر لازم از بانک
- مرچنت‌کد (`MerchantId`)، شماره ترمینال (`TerminalId`) و کلید ترمینال (`TerminalKey`، به‌صورت base64).
- IP سرور (`185.26.32.233`) باید در پنل پذیرنده برای درخواست‌های API مجاز باشد.
- آدرس بازگشت `https://kakaphone.com/api/payments/callback/<شناسه>/<توکن>/` از دامنه‌ی ثبت‌شده‌ی پذیرنده است.

## روند
1. `Request/PaymentRequest` با مبلغ ریال و `SignData` (Triple-DES، ECB، PKCS7 روی `TerminalId;OrderId;Amount`)؛ شناسه‌ی سفارش بانکی همان شناسه‌ی پرداخت است.
2. هدایت مشتری به `VPG/Purchase?Token=...`.
3. بانک با POST (`token`, `OrderId`, `ResCode`) برمی‌گردد؛ فقط `ResCode=0` و توکن برابر توکن ثبت‌شده ادامه می‌یابد.
4. `Advice/Verify` با `SignData` روی توکن؛ پرداخت فقط وقتی موفق است که `ResCode=0`، `OrderId` و مبلغ ریالی برابر پرداخت باشند. `RetrivalRefNo` به‌عنوان کد مرجع ذخیره می‌شود.

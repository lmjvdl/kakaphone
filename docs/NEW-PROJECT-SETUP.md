# راه‌اندازی کامل کاکافون؛ از صفر تا دیپلوی نهایی

این فهرست همه‌ی کارهای **دستی** است که بیرون از کد انجام می‌شود (حساب‌ها، سرور، کلیدها، دامنه، تنظیمات پنل). هر مرحله را به ترتیب انجام بدهید و تیک بزنید. هرچه در کد بوده (Docker، CI/CD، nginx، اسکریپت‌ها) از قبل آماده است.

> قانون اصلی: **هیچ چیز را از هوم‌پلاس استفاده نکنید**: نه سرور، نه کلید SSH، نه فایل‌های env، نه رمزها، نه حساب پیامک/درگاه. کاکافون سرور و اسرار جداگانه دارد.

`<owner>` = نام کاربری یا سازمان GitHub شما، `<domain>` = دامنه‌ی نهایی کاکافون (مثلاً `kakaphone.ir`).

---

## مرحله ۰ — حساب‌ها و خریدها

- [ ] دامنه (ترجیحاً `.ir`) را ثبت کنید؛ مالک باید همان کسی باشد که بعداً برای اینماد ثبت‌نام می‌کند.
- [ ] یک **سرور مجزا** (VPS) بخرید: اوبونتو ۲۴.۰۴، حداقل ۴ گیگ رم و ۴۰ گیگ دیسک (مثل سرور هوم‌پلاس، اما جدا).
- [ ] حساب GitHub (همان قبلی) برای ریپوی جدید.
- [ ] پنل پیامک (آی‌پی‌پنل): حساب جدا یا همان حساب با **خط و پترن‌های مخصوص کاکافون**.
- [ ] درگاه پرداخت (زرین‌پال یا زیبال و ...) با **دامنه‌ی کاکافون**؛ مرچنت‌کد مخصوص همین سایت.
- [ ] (اختیاری) حساب پستکس برای ارسال: کلید API و توکن وبهوک.
- [ ] (اختیاری) آروان‌کلود CDN برای دامنه.
- [ ] (اختیاری) حساب Google Analytics 4 و Search Console.

## مرحله ۱ — ساخت ریپوی GitHub و اولین push

```bash
cd /Users/lmjvdl/Documents/Programming/kakaphone
# قبل از push، دامنه‌ی نمونه را با دامنه‌ی واقعی عوض کنید (همه‌ی فایل‌ها یکجا)
grep -rl "kakaphone.example" . --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=.next | xargs sed -i '' 's/kakaphone\.example/<domain>/g'
git add -A && git commit -m "Initial Kakaphone codebase"
gh repo create <owner>/kakaphone --private --source=. --remote=origin --push
```

(روی لینوکس `sed -i` را بدون `''` بنویسید.)

## مرحله ۲ — تنظیمات ریپو در GitHub

- [ ] Settings → Actions → General: Actions را فعال کنید و **Workflow permissions** را روی «Read repository contents» بگذارید (workflowها خودشان مجوز خود را می‌گیرند).
- [ ] Settings → General → Pull Requests: فقط **Allow merge commits** فعال باشد (طبق قانون پروژه merge commit)، و «Automatically delete head branches» را روشن کنید.
- [ ] Settings → Environments → **New environment** با نام دقیق `production` (می‌توانید Required reviewers هم بگذارید؛ ولی آنگاه هر دیپلوی منتظر تأیید می‌ماند).
- [ ] Settings → Branches → Branch protection برای `main`: Require a pull request، Require status checks: `Backend tests`، `Frontend checks`، `Build images`؛ Require branches up to date.
- [ ] Settings → Code security: Dependabot alerts را روشن کنید (فایل `dependabot.yml` آماده است).
- [ ] Secrets را بعد از مرحله ۳ در Environment `production` (Settings → Environments → production → Environment secrets) بگذارید:
  - `DEPLOY_HOST` = آی‌پی یا دامنه‌ی سرور
  - `DEPLOY_SSH_KEY` = کلید خصوصی کاربر deploy (مرحله ۳)
  - `DEPLOY_KNOWN_HOSTS` = خروجی `ssh-keyscan` (مرحله ۳)
- [ ] ایمیج‌ها در GHCR ساخته می‌شوند: `ghcr.io/<owner>/kakaphone-backend` و `…-frontend`. پس از اولین build موفق، در Packages هر دو را به ریپو متصل کنید (Package settings → Manage Actions access → Add repository `kakaphone` با Read) تا سرور بتواند pull کند.

## مرحله ۳ — آماده‌سازی سرور

روی سرور جدید با کاربر root:

```bash
apt update && apt -y upgrade
curl -fsSL https://get.docker.com | sh
adduser --disabled-password --gecos "" deploy
usermod -aG docker deploy
mkdir -p /opt/kakaphone /var/backups/kakaphone && chown deploy:deploy /opt/kakaphone /var/backups/kakaphone
ufw allow OpenSSH && ufw allow 80 && ufw allow 443 && ufw --force enable
apt -y install git flock curl
```

- [ ] کلید SSH مخصوص دیپلوی را روی **کامپیوتر خودتان** بسازید (بدون passphrase):
  ```bash
  ssh-keygen -t ed25519 -f ~/.ssh/kakaphone_deploy -N "" -C "kakaphone-ci"
  ```
- [ ] روی سرور، فایل `/home/deploy/.ssh/authorized_keys` را بسازید (مجوز ۷۰۰ پوشه و ۶۰۰ فایل) با **یک خط** که کلید را فقط به اجرای `deploy <tag>` محدود می‌کند:
  ```
  command="/opt/kakaphone/infra/scripts/ci-entry.sh",restrict ssh-ed25519 AAAA... kakaphone-ci
  ```
  (به‌جای `AAAA...` محتوای `~/.ssh/kakaphone_deploy.pub`.) یک کلید دوم برای ورود خودتان (بدون `command=`) هم اضافه کنید.
- [ ] مقدار secretها را بسازید:
  ```bash
  cat ~/.ssh/kakaphone_deploy                    # → DEPLOY_SSH_KEY (کل فایل، با خط BEGIN/END)
  ssh-keyscan -t ed25519 <server-ip>             # → DEPLOY_KNOWN_HOSTS
  ```
- [ ] مخزن را روی سرور بگذارید (با deploy key فقط‌خواندنی یا توکن): 
  ```bash
  sudo -u deploy git clone https://github.com/<owner>/kakaphone.git /opt/kakaphone
  ```
  (اسکریپت `deploy.sh` فقط ایمیج می‌کشد؛ ولی `docker-compose.yml`، nginx و اسکریپت‌ها از همین کلون خوانده می‌شوند، پس بعد از تغییر فایل‌های `infra/` روی سرور `git pull` بزنید.)

## مرحله ۴ — فایل‌های env روی سرور (هرگز commit نمی‌شوند)

در `/opt/kakaphone/infra`:

```bash
cp .env.example .env
cp backend.env.example backend.env
cp postgres.env.example postgres.env
chmod 600 .env backend.env postgres.env
```

- [ ] `infra/.env`: `IMAGE_REPO=ghcr.io/<owner>/kakaphone`، `NEXT_PUBLIC_SITE_URL/API_URL/MEDIA_URL=https://<domain>`، مشخصات تماس، `NGINX_SITE=site-http.conf` (تا صدور گواهی).
- [ ] `infra/postgres.env`: رمز قوی `POSTGRES_PASSWORD` (`python3 -c "import secrets;print(secrets.token_urlsafe(32))"`).
- [ ] `infra/backend.env`:
  - `DJANGO_SECRET_KEY` طولانی و تصادفی (`secrets.token_urlsafe(64)`)
  - `DATABASE_URL` با همان رمز postgres
  - `DJANGO_ALLOWED_HOSTS=<domain>`، `CORS_ALLOWED_ORIGINS` و `CSRF_TRUSTED_ORIGINS=https://<domain>`
  - `FRONTEND_URL` و `BACKEND_PUBLIC_URL=https://<domain>`
  - `TRUST_PROXY_HEADERS=true`، `PAYMENTS_ALLOW_FAKE=false`، `OTP_FAKE_MODE=false`
  - `SECURE_SSL_REDIRECT=false` تا HTTPS آماده شود (بعد `true`)
  - ادمین اول: `DJANGO_SEED_ON_START=true`، `SEED_SUPERUSER_USERNAME` و **رمز قوی** (نه `1234`)؛ بعد از اولین بالا آمدن حتماً `DJANGO_SEED_ON_START=false`
  - در صورت استفاده از پستکس: `POSTEX_API_KEY` و `POSTEX_WEBHOOK_TOKEN`

## مرحله ۵ — DNS و HTTPS

- [ ] رکورد `A` برای `<domain>` و `www` به IP سرور (یا به آروان اگر CDN دارید).
- [ ] روی سرور (با کاربر deploy):
  ```bash
  cd /opt/kakaphone/infra
  docker compose up -d nginx           # با site-http.conf
  ./scripts/issue-cert.sh you@example.com <domain> www.<domain>
  ```
- [ ] در `infra/.env`، `NGINX_SITE=site-tls.conf` و `docker compose up -d nginx`.
- [ ] کرون تمدید گواهی و پشتیبان (با `crontab -e` برای کاربر deploy):
  ```
  17 3 * * * /opt/kakaphone/infra/scripts/renew-certs.sh
  30 2 * * * /opt/kakaphone/infra/scripts/backup.sh
  ```
- [ ] بعد از تأیید HTTPS: `SECURE_SSL_REDIRECT=true` در `backend.env`.
- [ ] (فقط با آروان) `./scripts/arvan-ips.sh nginx` و سرویس فایروال: `sudo cp infra/scripts/kakaphone-firewall.service /etc/systemd/system/ && sudo systemctl enable --now kakaphone-firewall` (فقط وقتی پروکسی CDN فعال است).
- [ ] نسخه‌ی پشتیبان را به یک مکان **بیرون از سرور** هم کپی کنید (rsync/rclone).

## مرحله ۶ — مقادیر عمومی ساخت (در ریپو، با PR)

فایل `infra/public-build.env` را ویرایش کنید و با یک PR به `main` بدهید (این مقادیر هنگام build داخل ایمیج فرانت قرار می‌گیرند):

- [ ] `NEXT_PUBLIC_SITE_URL`، `NEXT_PUBLIC_API_URL`، `NEXT_PUBLIC_MEDIA_URL` با دامنه‌ی واقعی (اگر در مرحله ۱ جایگزین شده، همان درست است).
- [ ] شماره‌ی تماس، تلفن ثابت، ایمیل، کد پستی، آدرس فروشگاه.
- [ ] `NEXT_PUBLIC_GA_MEASUREMENT_ID` و `NEXT_PUBLIC_GSC_VERIFICATION` (در صورت استفاده).
- [ ] لینک‌های شبکه‌های اجتماعی و `NEXT_PUBLIC_ENAMAD_URL` (بعد از صدور نماد).

## مرحله ۷ — اولین دیپلوی

- [ ] هر چیزی که در `main` merge شود، CI را اجرا می‌کند: تست‌ها ← build ایمیج ← **Deploy to production**. اولین merge (یا یک PR کوچک مثل تنظیم `public-build.env`) را انجام دهید.
- [ ] در تب Actions ببینید job «Deploy to production» سبز شود. اگر قرمز شد: لاگ را بخوانید؛ خطاهای رایج: secret اشتباه، pull نشدن ایمیج (دسترسی Package)، `IMAGE_REPO` غلط، نبودن `.env` روی سرور.
- [ ] روی سرور: 
  ```bash
  docker compose ps
  curl -s https://<domain>/api/health/
  docker compose exec backend python manage.py seed_defaults    # قالب پیامک، روش‌های ارسال، دپارتمان‌ها
  docker compose exec backend python manage.py seed_catalog     # دسته‌بندی‌ها و برندهای واقعی موبایل (بی‌خطر و تکرارپذیر)
  docker compose exec backend python manage.py load_geo         # استان‌ها و شهرها
  ```
- [ ] به `https://<domain>/admin` با ادمین بالا وارد شوید و رمز را در صورت لزوم عوض کنید؛ `DJANGO_SEED_ON_START=false` را یادتان نرود.
- [ ] **هرگز** `seed_demo` را روی سرور واقعی اجرا نکنید.
- [ ] برگشت اضطراری: Actions → Rollback → Run workflow با SHA کامل دیپلوی قبلی.

## مرحله ۸ — تنظیمات داخل پنل ادمین

- [ ] **سرویس پیامک**: تنظیمات ← پیامک؛ نوع آی‌پی‌پنل، کلید API، شماره‌ی خط؛ دکمه‌ی «اعتبار»؛ شماره‌ی مدیران.
- [ ] **پترن‌های پیامک** مطابق `docs/sms-payamito.md` با دامنه‌ی خودتان در پیامیتو بسازید و `bodyId` تأییدشده را در «قالب‌های پیامک» بگذارید؛ «ارسال آزمایشی».
- [ ] **درگاه پرداخت**: مرچنت‌کد واقعی، درگاه آزمایشی (fake) را غیرفعال کنید، یک تراکنش واقعی کوچک انجام دهید و از برگشت callback مطمئن شوید.
- [ ] **ارسال**: آدرس مبدأ، روش پیش‌فرض، پستکس/باربری، فعال‌کردن «تحویل حضوری» با آدرس و ساعت کاری.
- [ ] دسته‌بندی‌ها (گوشی، لوازم جانبی، ...)، برندها، ویژگی‌ها (حافظه، رنگ، ...)، محصولات واقعی، موجودی و بنرهای صفحه‌ی اصلی.
- [ ] نقش‌ها، دپارتمان‌های تیکت و SLA؛ متن صفحه‌های قانونی (`/terms` و ...) را با اطلاعات کاکافون بازبینی کنید.
- [ ] فید مارکت‌پلیس‌ها (ترب و ...)، توکن‌ها و فعال‌سازی.
- [ ] اگر ردیابی IMEI/سریال می‌خواهید، `tracking_mode` را برای دسته‌های موبایل روی `serial` بگذارید (طبق `docs/ACCOUNTING_PHASES.md`).

## مرحله ۹ — سئو و اعتبار

- [ ] Search Console: افزودن دامنه، تأیید با متای `NEXT_PUBLIC_GSC_VERIFICATION`، ثبت `https://<domain>/sitemap.xml`.
- [ ] GA4: ساخت property و قراردادن شناسه در `public-build.env`.
- [ ] اینماد: طبق `docs/enamad.md`؛ بعد از صدور، `NEXT_PUBLIC_ENAMAD_URL`.
- [ ] ثبت سایت در ترب/باسلام (فید) پس از آماده شدن محصولات.

## مرحله ۱۰ — بازبینی نهایی (قبل از اعلام عمومی)

- [ ] `OTP_FAKE_MODE=false`، `PAYMENTS_ALLOW_FAKE=false`، رمز ادمین قوی.
- [ ] ورود با پیامک واقعی، سفارش و پرداخت واقعی، پیامک سفارش، تیکت، رهگیری.
- [ ] HTTPS، تغییر مسیر `www`، سرتیترهای امنیتی (`curl -I https://<domain>`).
- [ ] پشتیبان شبانه واقعاً فایل می‌سازد (`ls /var/backups/kakaphone`) و بازیابی یک‌بار آزموده شده است.
- [ ] لوگو: نسخه‌ی نهایی در `frontend/brand-src/*.svg` است و همه‌ی اندازه‌ها در `docs/brand-kit` ساخته شده‌اند. برای تغییر لوگو SVGها را عوض و `node frontend/scripts/generate-brand.mjs` را اجرا کنید.

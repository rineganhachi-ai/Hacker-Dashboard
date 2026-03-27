import { useState } from 'react';
import { GlitchText, HackerCard, HackerBadge } from '@/components/HackerUI';
import { Code, ChevronDown, ChevronRight, Copy, Check } from 'lucide-react';

interface Command {
  cmd: string;
  desc: string;
  example?: string;
}

interface Section {
  title: string;
  commands: Command[];
}

interface Language {
  id: string;
  label: string;
  color: string;
  badge: string;
  sections: Section[];
}

const LANGUAGES: Language[] = [
  {
    id: 'laravel',
    label: 'LARAVEL',
    color: '#ff4500',
    badge: 'PHP Framework',
    sections: [
      {
        title: 'ARTISAN :: PROJECT SETUP',
        commands: [
          { cmd: 'composer create-project laravel/laravel nama-project', desc: 'Buat project Laravel baru dari composer', example: 'composer create-project laravel/laravel blog' },
          { cmd: 'php artisan serve', desc: 'Jalankan development server Laravel di localhost:8000' },
          { cmd: 'php artisan serve --host=0.0.0.0 --port=8080', desc: 'Jalankan server dengan host dan port custom' },
          { cmd: 'php artisan key:generate', desc: 'Generate APP_KEY baru di file .env' },
          { cmd: 'php artisan optimize', desc: 'Cache route, config, dan view untuk performa lebih cepat' },
          { cmd: 'php artisan optimize:clear', desc: 'Hapus semua cache (config, route, view, event)' },
          { cmd: 'php artisan down', desc: 'Aktifkan maintenance mode (app jadi offline)' },
          { cmd: 'php artisan up', desc: 'Nonaktifkan maintenance mode (app kembali online)' },
          { cmd: 'php artisan env', desc: 'Tampilkan environment yang sedang aktif (local/production)' },
        ]
      },
      {
        title: 'ARTISAN :: MAKE (GENERATE FILE)',
        commands: [
          { cmd: 'php artisan make:model NamaModel', desc: 'Buat file Model baru', example: 'php artisan make:model Post' },
          { cmd: 'php artisan make:model NamaModel -m', desc: 'Buat Model + Migration sekaligus', example: 'php artisan make:model Post -m' },
          { cmd: 'php artisan make:model NamaModel -mcr', desc: 'Buat Model + Migration + Controller + Resource sekaligus' },
          { cmd: 'php artisan make:controller NamaController', desc: 'Buat Controller kosong', example: 'php artisan make:controller PostController' },
          { cmd: 'php artisan make:controller NamaController --resource', desc: 'Buat Controller dengan method CRUD (index, create, store, show, edit, update, destroy)' },
          { cmd: 'php artisan make:controller NamaController --api', desc: 'Buat Controller API (tanpa create & edit)' },
          { cmd: 'php artisan make:migration nama_migration', desc: 'Buat file migration baru', example: 'php artisan make:migration create_posts_table' },
          { cmd: 'php artisan make:seeder NamaSeeder', desc: 'Buat file seeder untuk isi data dummy', example: 'php artisan make:seeder PostSeeder' },
          { cmd: 'php artisan make:factory NamaFactory', desc: 'Buat factory untuk data faker', example: 'php artisan make:factory PostFactory' },
          { cmd: 'php artisan make:request NamaRequest', desc: 'Buat Form Request untuk validasi', example: 'php artisan make:request StorePostRequest' },
          { cmd: 'php artisan make:middleware NamaMiddleware', desc: 'Buat Middleware baru', example: 'php artisan make:middleware CheckAge' },
          { cmd: 'php artisan make:event NamaEvent', desc: 'Buat file Event', example: 'php artisan make:event OrderShipped' },
          { cmd: 'php artisan make:listener NamaListener --event=NamaEvent', desc: 'Buat Listener untuk Event tertentu' },
          { cmd: 'php artisan make:job NamaJob', desc: 'Buat Job untuk queue/antrian proses', example: 'php artisan make:job SendEmailJob' },
          { cmd: 'php artisan make:mail NamaMail', desc: 'Buat class Mailable untuk kirim email', example: 'php artisan make:mail WelcomeMail' },
          { cmd: 'php artisan make:notification NamaNotification', desc: 'Buat Notification (email, SMS, database)', example: 'php artisan make:notification InvoicePaid' },
          { cmd: 'php artisan make:policy NamaPolicy --model=NamaModel', desc: 'Buat Policy untuk otorisasi', example: 'php artisan make:policy PostPolicy --model=Post' },
          { cmd: 'php artisan make:command NamaCommand', desc: 'Buat Artisan Command custom sendiri' },
          { cmd: 'php artisan make:observer NamaObserver --model=NamaModel', desc: 'Buat Observer untuk monitor perubahan model' },
          { cmd: 'php artisan make:rule NamaRule', desc: 'Buat custom validation rule' },
          { cmd: 'php artisan make:channel NamaChannel', desc: 'Buat Broadcasting Channel' },
          { cmd: 'php artisan make:scope NamaScope', desc: 'Buat Eloquent Scope' },
          { cmd: 'php artisan make:resource NamaResource', desc: 'Buat API Resource untuk format response JSON' },
          { cmd: 'php artisan make:test NamaTest', desc: 'Buat file unit test', example: 'php artisan make:test PostTest' },
          { cmd: 'php artisan make:test NamaTest --feature', desc: 'Buat file feature test' },
        ]
      },
      {
        title: 'ARTISAN :: DATABASE & MIGRATION',
        commands: [
          { cmd: 'php artisan migrate', desc: 'Jalankan semua migration yang belum dijalankan' },
          { cmd: 'php artisan migrate:fresh', desc: 'Hapus semua tabel lalu migrate ulang dari awal (DATA HILANG)' },
          { cmd: 'php artisan migrate:fresh --seed', desc: 'Fresh migrate + isi data seeder' },
          { cmd: 'php artisan migrate:refresh', desc: 'Rollback semua migration lalu migrate ulang' },
          { cmd: 'php artisan migrate:rollback', desc: 'Rollback batch migration terakhir' },
          { cmd: 'php artisan migrate:rollback --step=3', desc: 'Rollback 3 batch migration terakhir' },
          { cmd: 'php artisan migrate:status', desc: 'Tampilkan status semua migration (sudah/belum dijalankan)' },
          { cmd: 'php artisan migrate:reset', desc: 'Rollback SEMUA migration' },
          { cmd: 'php artisan db:seed', desc: 'Jalankan semua DatabaseSeeder' },
          { cmd: 'php artisan db:seed --class=NamaSeeder', desc: 'Jalankan seeder tertentu saja', example: 'php artisan db:seed --class=PostSeeder' },
          { cmd: 'php artisan db:wipe', desc: 'Hapus semua tabel, view, dan type di database' },
          { cmd: 'php artisan model:show NamaModel', desc: 'Tampilkan info lengkap sebuah model (kolom, relasi, dll)' },
        ]
      },
      {
        title: 'ARTISAN :: CACHE & CONFIG',
        commands: [
          { cmd: 'php artisan cache:clear', desc: 'Hapus semua application cache' },
          { cmd: 'php artisan config:cache', desc: 'Cache semua config jadi satu file (untuk production)' },
          { cmd: 'php artisan config:clear', desc: 'Hapus config cache' },
          { cmd: 'php artisan route:cache', desc: 'Cache semua route (mempercepat loading)' },
          { cmd: 'php artisan route:clear', desc: 'Hapus route cache' },
          { cmd: 'php artisan route:list', desc: 'Tampilkan daftar semua route yang terdaftar' },
          { cmd: 'php artisan route:list --name=api', desc: 'Filter route berdasarkan nama' },
          { cmd: 'php artisan view:cache', desc: 'Compile semua Blade template (mempercepat render)' },
          { cmd: 'php artisan view:clear', desc: 'Hapus compiled view cache' },
          { cmd: 'php artisan event:cache', desc: 'Cache semua event dan listener' },
          { cmd: 'php artisan event:clear', desc: 'Hapus event cache' },
          { cmd: 'php artisan event:list', desc: 'Tampilkan semua event dan listener yang terdaftar' },
        ]
      },
      {
        title: 'ARTISAN :: QUEUE & SCHEDULER',
        commands: [
          { cmd: 'php artisan queue:work', desc: 'Jalankan queue worker (proses antrian job)' },
          { cmd: 'php artisan queue:work --queue=high,default', desc: 'Jalankan worker dengan prioritas queue tertentu' },
          { cmd: 'php artisan queue:listen', desc: 'Listen queue dan restart otomatis setiap ada perubahan kode' },
          { cmd: 'php artisan queue:failed', desc: 'Tampilkan daftar job yang gagal' },
          { cmd: 'php artisan queue:retry all', desc: 'Retry semua failed jobs' },
          { cmd: 'php artisan queue:flush', desc: 'Hapus semua failed jobs' },
          { cmd: 'php artisan queue:clear', desc: 'Hapus semua job dari queue' },
          { cmd: 'php artisan schedule:run', desc: 'Jalankan semua task scheduler yang sudah waktunya' },
          { cmd: 'php artisan schedule:list', desc: 'Tampilkan semua scheduled task dan kapan dijalankan' },
          { cmd: 'php artisan schedule:work', desc: 'Jalankan scheduler setiap menit (development only)' },
        ]
      },
      {
        title: 'ARTISAN :: STORAGE & LINK',
        commands: [
          { cmd: 'php artisan storage:link', desc: 'Buat symbolic link dari public/storage ke storage/app/public' },
          { cmd: 'php artisan storage:unlink', desc: 'Hapus symbolic link storage' },
          { cmd: 'php artisan vendor:publish', desc: 'Publish file config/resource dari package ke project' },
          { cmd: 'php artisan vendor:publish --provider="Vendor\\Package\\ServiceProvider"', desc: 'Publish dari service provider tertentu' },
          { cmd: 'php artisan package:discover', desc: 'Rebuild cache package manifest (setelah install package baru)' },
        ]
      },
      {
        title: 'ARTISAN :: AUTH & SECURITY',
        commands: [
          { cmd: 'php artisan auth:clear-resets', desc: 'Hapus semua expired password reset tokens' },
          { cmd: 'php artisan passport:install', desc: 'Buat encryption keys untuk Laravel Passport (OAuth2)' },
          { cmd: 'php artisan passport:client --personal', desc: 'Buat personal access client untuk Passport' },
          { cmd: 'php artisan sanctum:prune-expired --hours=24', desc: 'Hapus expired Sanctum tokens lebih dari 24 jam' },
        ]
      },
      {
        title: 'ARTISAN :: TINKER (REPL)',
        commands: [
          { cmd: 'php artisan tinker', desc: 'Buka REPL interaktif untuk test code Laravel langsung' },
          { cmd: 'User::all()', desc: '[Dalam Tinker] Ambil semua data user dari database' },
          { cmd: 'User::find(1)', desc: '[Dalam Tinker] Cari user dengan id=1' },
          { cmd: 'User::where("email", "test@test.com")->first()', desc: '[Dalam Tinker] Cari user berdasarkan email' },
          { cmd: 'User::factory()->create()', desc: '[Dalam Tinker] Buat 1 data user palsu dengan factory' },
          { cmd: 'User::factory(10)->create()', desc: '[Dalam Tinker] Buat 10 data user palsu sekaligus' },
          { cmd: 'DB::table("users")->get()', desc: '[Dalam Tinker] Query langsung ke tabel users' },
          { cmd: 'Hash::make("password123")', desc: '[Dalam Tinker] Hash sebuah password' },
          { cmd: 'Artisan::call("migrate")', desc: '[Dalam Tinker] Panggil artisan command dari dalam tinker' },
        ]
      },
      {
        title: 'COMPOSER :: PACKAGE MANAGER',
        commands: [
          { cmd: 'composer install', desc: 'Install semua dependency dari composer.lock' },
          { cmd: 'composer update', desc: 'Update semua package ke versi terbaru yang diizinkan' },
          { cmd: 'composer require vendor/package', desc: 'Tambah package baru', example: 'composer require spatie/laravel-permission' },
          { cmd: 'composer remove vendor/package', desc: 'Hapus package dari project' },
          { cmd: 'composer dump-autoload', desc: 'Regenerate autoloader (setelah tambah class baru)' },
          { cmd: 'composer dump-autoload -o', desc: 'Regenerate autoloader teroptimasi (untuk production)' },
          { cmd: 'composer show', desc: 'Tampilkan semua package yang terinstall' },
          { cmd: 'composer outdated', desc: 'Tampilkan package yang sudah ada versi terbarunya' },
          { cmd: 'composer self-update', desc: 'Update composer itu sendiri ke versi terbaru' },
        ]
      },
    ]
  },
  {
    id: 'python',
    label: 'PYTHON',
    color: '#00bfff',
    badge: 'Programming Language',
    sections: [
      {
        title: 'PY :: ENVIRONMENT & SETUP',
        commands: [
          { cmd: 'python --version', desc: 'Cek versi Python yang aktif' },
          { cmd: 'python3 --version', desc: 'Cek versi Python3' },
          { cmd: 'which python3', desc: 'Cek path lokasi Python3 terinstall' },
          { cmd: 'python3 -m venv nama-env', desc: 'Buat virtual environment baru', example: 'python3 -m venv venv' },
          { cmd: 'source venv/bin/activate', desc: 'Aktifkan virtual environment (Linux/Mac)' },
          { cmd: 'venv\\Scripts\\activate', desc: 'Aktifkan virtual environment (Windows CMD)' },
          { cmd: 'deactivate', desc: 'Nonaktifkan virtual environment yang aktif' },
          { cmd: 'python3 -m venv venv && source venv/bin/activate', desc: 'Buat dan langsung aktifkan venv sekaligus' },
          { cmd: 'conda create -n nama-env python=3.11', desc: 'Buat environment dengan Anaconda', example: 'conda create -n myapp python=3.11' },
          { cmd: 'conda activate nama-env', desc: 'Aktifkan environment conda' },
          { cmd: 'conda deactivate', desc: 'Deaktifkan environment conda' },
        ]
      },
      {
        title: 'PY :: PIP PACKAGE MANAGER',
        commands: [
          { cmd: 'pip install nama-package', desc: 'Install package Python', example: 'pip install requests' },
          { cmd: 'pip install nama-package==1.2.3', desc: 'Install package versi spesifik', example: 'pip install django==4.2' },
          { cmd: 'pip install -r requirements.txt', desc: 'Install semua package dari file requirements.txt' },
          { cmd: 'pip install -U nama-package', desc: 'Update package ke versi terbaru' },
          { cmd: 'pip uninstall nama-package', desc: 'Hapus package yang terinstall' },
          { cmd: 'pip list', desc: 'Tampilkan semua package yang terinstall' },
          { cmd: 'pip show nama-package', desc: 'Tampilkan info detail sebuah package' },
          { cmd: 'pip freeze', desc: 'Tampilkan semua package dengan versinya (format requirements)' },
          { cmd: 'pip freeze > requirements.txt', desc: 'Simpan daftar package ke file requirements.txt' },
          { cmd: 'pip check', desc: 'Cek jika ada konflik dependency antar package' },
          { cmd: 'pip cache purge', desc: 'Hapus semua pip cache' },
          { cmd: 'pip install --upgrade pip', desc: 'Update pip ke versi terbaru' },
          { cmd: 'pip install pipreqs && pipreqs .', desc: 'Generate requirements.txt otomatis dari import yang digunakan di kode' },
        ]
      },
      {
        title: 'PY :: MENJALANKAN SCRIPT',
        commands: [
          { cmd: 'python3 nama_file.py', desc: 'Jalankan file Python', example: 'python3 app.py' },
          { cmd: 'python3 -c "print(\'Hello World\')"', desc: 'Jalankan kode Python langsung dari terminal (one-liner)' },
          { cmd: 'python3 -m nama_modul', desc: 'Jalankan modul sebagai script', example: 'python3 -m http.server 8000' },
          { cmd: 'python3 -i nama_file.py', desc: 'Jalankan file lalu masuk ke mode interaktif (REPL)' },
          { cmd: 'python3', desc: 'Masuk ke Python REPL (interactive shell)' },
          { cmd: 'python3 -u nama_file.py', desc: 'Jalankan script dengan unbuffered output (langsung tampil)' },
          { cmd: 'python3 -O nama_file.py', desc: 'Jalankan script mode optimized (hapus assertion)' },
          { cmd: 'python3 -m pytest', desc: 'Jalankan semua test dengan pytest' },
          { cmd: 'python3 -m pytest tests/test_file.py -v', desc: 'Jalankan test file tertentu dengan verbose' },
          { cmd: 'python3 -m pytest -k "nama_test"', desc: 'Jalankan test tertentu berdasarkan nama' },
        ]
      },
      {
        title: 'PY :: DJANGO FRAMEWORK',
        commands: [
          { cmd: 'django-admin startproject nama_project', desc: 'Buat project Django baru', example: 'django-admin startproject myblog' },
          { cmd: 'python manage.py startapp nama_app', desc: 'Buat aplikasi (module) baru dalam project', example: 'python manage.py startapp blog' },
          { cmd: 'python manage.py runserver', desc: 'Jalankan development server Django di port 8000' },
          { cmd: 'python manage.py runserver 0.0.0.0:8080', desc: 'Jalankan server di host & port custom' },
          { cmd: 'python manage.py makemigrations', desc: 'Generate file migration dari perubahan model' },
          { cmd: 'python manage.py migrate', desc: 'Terapkan semua migration ke database' },
          { cmd: 'python manage.py createsuperuser', desc: 'Buat akun admin/superuser untuk Django Admin' },
          { cmd: 'python manage.py shell', desc: 'Buka Django shell (REPL dengan context project)' },
          { cmd: 'python manage.py shell_plus', desc: 'Buka enhanced shell (auto-import semua model) — butuh django-extensions' },
          { cmd: 'python manage.py dbshell', desc: 'Buka shell database langsung (psql, mysql, sqlite)' },
          { cmd: 'python manage.py collectstatic', desc: 'Kumpulkan semua static files ke satu folder (untuk production)' },
          { cmd: 'python manage.py test', desc: 'Jalankan semua unit test' },
          { cmd: 'python manage.py test nama_app', desc: 'Jalankan test di aplikasi tertentu saja' },
          { cmd: 'python manage.py loaddata fixtures.json', desc: 'Load data fixture ke database' },
          { cmd: 'python manage.py dumpdata > fixtures.json', desc: 'Export semua data database ke file JSON' },
          { cmd: 'python manage.py check', desc: 'Periksa project untuk masalah umum tanpa menjalankan server' },
          { cmd: 'python manage.py showmigrations', desc: 'Tampilkan semua migration dan statusnya' },
          { cmd: 'python manage.py sqlmigrate app_name 0001', desc: 'Tampilkan SQL query dari migration tertentu' },
          { cmd: 'python manage.py flush', desc: 'Hapus semua data di database (reset ke awal)' },
        ]
      },
      {
        title: 'PY :: FLASK FRAMEWORK',
        commands: [
          { cmd: 'pip install flask', desc: 'Install Flask framework' },
          { cmd: 'flask run', desc: 'Jalankan Flask development server' },
          { cmd: 'flask run --host=0.0.0.0 --port=5000', desc: 'Jalankan Flask dengan host & port custom' },
          { cmd: 'flask run --debug', desc: 'Jalankan Flask dengan debug mode aktif (auto-reload)' },
          { cmd: 'FLASK_APP=app.py flask run', desc: 'Set file app Flask secara manual sebelum run' },
          { cmd: 'flask shell', desc: 'Buka Flask shell (REPL dengan context aplikasi)' },
          { cmd: 'flask db init', desc: 'Inisialisasi Flask-Migrate untuk migrasi database' },
          { cmd: 'flask db migrate -m "pesan migration"', desc: 'Generate migration baru dari perubahan model' },
          { cmd: 'flask db upgrade', desc: 'Terapkan migration terbaru ke database' },
          { cmd: 'flask db downgrade', desc: 'Rollback migration satu langkah ke belakang' },
          { cmd: 'flask routes', desc: 'Tampilkan semua route yang terdaftar di aplikasi Flask' },
        ]
      },
      {
        title: 'PY :: FASTAPI & UVICORN',
        commands: [
          { cmd: 'pip install fastapi uvicorn', desc: 'Install FastAPI dan ASGI server Uvicorn' },
          { cmd: 'uvicorn main:app --reload', desc: 'Jalankan FastAPI dengan auto-reload saat kode berubah' },
          { cmd: 'uvicorn main:app --host 0.0.0.0 --port 8000', desc: 'Jalankan di semua interface dengan port 8000' },
          { cmd: 'uvicorn main:app --workers 4', desc: 'Jalankan dengan 4 worker process (untuk production)' },
          { cmd: 'gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker', desc: 'Jalankan FastAPI via Gunicorn (production)' },
        ]
      },
      {
        title: 'PY :: DEBUGGING & PROFILING',
        commands: [
          { cmd: 'python3 -m pdb nama_file.py', desc: 'Jalankan script dengan Python Debugger (pdb)' },
          { cmd: 'import pdb; pdb.set_trace()', desc: '[Dalam kode] Set breakpoint manual untuk debugging' },
          { cmd: 'breakpoint()', desc: '[Dalam kode] Shortcut Python 3.7+ untuk set breakpoint' },
          { cmd: 'python3 -m cProfile -s cumulative nama_file.py', desc: 'Profiling performa script (tampilkan fungsi paling lambat)' },
          { cmd: 'python3 -m timeit "kode_python"', desc: 'Ukur waktu eksekusi sebuah expression', example: 'python3 -m timeit "[x**2 for x in range(1000)]"' },
          { cmd: 'python3 -m trace --trace nama_file.py', desc: 'Tampilkan setiap baris yang dieksekusi saat runtime' },
        ]
      },
      {
        title: 'PY :: TOOLS POPULER',
        commands: [
          { cmd: 'black nama_file.py', desc: 'Format kode Python otomatis (code formatter)', example: 'black app.py' },
          { cmd: 'black .', desc: 'Format semua file Python di direktori saat ini' },
          { cmd: 'flake8 nama_file.py', desc: 'Cek style kode Python (linter)', example: 'flake8 app.py' },
          { cmd: 'mypy nama_file.py', desc: 'Cek type hints (static type checker)' },
          { cmd: 'isort nama_file.py', desc: 'Sort dan rapikan import secara otomatis' },
          { cmd: 'bandit -r .', desc: 'Security linter — cek kerentanan keamanan dalam kode Python' },
          { cmd: 'pylint nama_file.py', desc: 'Analisis kualitas kode Python secara menyeluruh' },
          { cmd: 'autopep8 --in-place nama_file.py', desc: 'Auto-fix style masalah berdasarkan PEP8' },
          { cmd: 'poetry init', desc: 'Inisialisasi project baru dengan Poetry (dependency manager modern)' },
          { cmd: 'poetry add nama-package', desc: 'Tambah dependency dengan Poetry', example: 'poetry add fastapi' },
          { cmd: 'poetry install', desc: 'Install semua dependency dari pyproject.toml' },
          { cmd: 'poetry run python app.py', desc: 'Jalankan script dalam environment Poetry' },
          { cmd: 'poetry shell', desc: 'Aktifkan shell dalam virtual environment Poetry' },
        ]
      },
    ]
  },
  {
    id: 'php',
    label: 'PHP',
    color: '#a78bfa',
    badge: 'Server-Side Language',
    sections: [
      {
        title: 'PHP :: DASAR & MENJALANKAN',
        commands: [
          { cmd: 'php --version', desc: 'Cek versi PHP yang aktif' },
          { cmd: 'php -v', desc: 'Shortcut cek versi PHP' },
          { cmd: 'php nama_file.php', desc: 'Jalankan file PHP dari terminal', example: 'php index.php' },
          { cmd: 'php -r "echo PHP_VERSION;"', desc: 'Jalankan kode PHP satu baris dari terminal' },
          { cmd: 'php -a', desc: 'Masuk ke mode interaktif PHP (REPL)' },
          { cmd: 'php -S localhost:8000', desc: 'Jalankan built-in PHP web server di localhost:8000' },
          { cmd: 'php -S 0.0.0.0:8080 -t public/', desc: 'Jalankan server dengan document root di folder public/' },
          { cmd: 'php -l nama_file.php', desc: 'Cek syntax error file PHP tanpa menjalankannya', example: 'php -l index.php' },
          { cmd: 'php --ini', desc: 'Tampilkan lokasi file php.ini yang sedang digunakan' },
          { cmd: 'php -m', desc: 'Tampilkan semua extension PHP yang aktif/terinstall' },
          { cmd: 'php -i', desc: 'Tampilkan info konfigurasi PHP lengkap (seperti phpinfo())' },
          { cmd: 'php -i | grep "pdo"', desc: 'Filter info PHP untuk mencari konfigurasi tertentu (misal PDO)' },
        ]
      },
      {
        title: 'PHP :: COMPOSER',
        commands: [
          { cmd: 'composer init', desc: 'Inisialisasi project PHP baru dengan composer.json interaktif' },
          { cmd: 'composer install', desc: 'Install semua dependency dari composer.lock' },
          { cmd: 'composer install --no-dev', desc: 'Install hanya dependency production (tanpa dev package)' },
          { cmd: 'composer update', desc: 'Update semua package ke versi terbaru yang diizinkan' },
          { cmd: 'composer update vendor/package', desc: 'Update satu package tertentu saja' },
          { cmd: 'composer require vendor/package', desc: 'Tambah package baru', example: 'composer require guzzlehttp/guzzle' },
          { cmd: 'composer require vendor/package --dev', desc: 'Tambah package hanya untuk development', example: 'composer require phpunit/phpunit --dev' },
          { cmd: 'composer remove vendor/package', desc: 'Hapus package dari project' },
          { cmd: 'composer show', desc: 'Tampilkan semua package terinstall dengan versinya' },
          { cmd: 'composer show vendor/package', desc: 'Tampilkan detail info sebuah package' },
          { cmd: 'composer outdated', desc: 'Tampilkan package yang ada versi update tersedia' },
          { cmd: 'composer dump-autoload', desc: 'Regenerate autoloader class map' },
          { cmd: 'composer dump-autoload --optimize', desc: 'Buat autoloader teroptimasi (untuk production)' },
          { cmd: 'composer check-platform-reqs', desc: 'Cek apakah platform memenuhi syarat semua dependency' },
          { cmd: 'composer validate', desc: 'Validasi file composer.json apakah valid' },
          { cmd: 'composer create-project vendor/package nama-folder', desc: 'Buat project baru dari template package', example: 'composer create-project symfony/skeleton myapp' },
          { cmd: 'composer global require vendor/package', desc: 'Install package secara global (tersedia di semua project)' },
          { cmd: 'composer config --list', desc: 'Tampilkan semua konfigurasi composer aktif' },
          { cmd: 'composer clear-cache', desc: 'Hapus composer cache' },
          { cmd: 'composer diagnose', desc: 'Diagnosa masalah konfigurasi composer' },
        ]
      },
      {
        title: 'PHP :: PHPUNIT TESTING',
        commands: [
          { cmd: './vendor/bin/phpunit', desc: 'Jalankan semua unit test' },
          { cmd: './vendor/bin/phpunit --filter NamaTest', desc: 'Jalankan test class atau method tertentu' },
          { cmd: './vendor/bin/phpunit tests/NamaTest.php', desc: 'Jalankan file test tertentu saja' },
          { cmd: './vendor/bin/phpunit --coverage-html coverage/', desc: 'Buat laporan code coverage dalam format HTML' },
          { cmd: './vendor/bin/phpunit --verbose', desc: 'Tampilkan output test lebih detail' },
          { cmd: './vendor/bin/phpunit --list-tests', desc: 'Tampilkan semua test yang tersedia tanpa menjalankannya' },
          { cmd: 'php artisan test', desc: 'Jalankan test via Artisan (Laravel)' },
          { cmd: 'php artisan test --parallel', desc: 'Jalankan test secara paralel (lebih cepat)' },
        ]
      },
      {
        title: 'PHP :: EXTENSION & KONFIGURASI',
        commands: [
          { cmd: 'php -m | grep pdo', desc: 'Cek apakah extension PDO aktif' },
          { cmd: 'php -m | grep gd', desc: 'Cek apakah extension GD (image) aktif' },
          { cmd: 'php -m | grep mbstring', desc: 'Cek apakah extension mbstring aktif' },
          { cmd: 'pecl install nama-extension', desc: 'Install extension PHP via PECL', example: 'pecl install redis' },
          { cmd: 'php --ri nama-extension', desc: 'Tampilkan info konfigurasi sebuah extension', example: 'php --ri curl' },
          { cmd: 'sudo phpenmod nama-extension', desc: 'Aktifkan extension PHP (Ubuntu/Debian)' },
          { cmd: 'sudo phpdismod nama-extension', desc: 'Nonaktifkan extension PHP (Ubuntu/Debian)' },
          { cmd: 'sudo service php8.2-fpm restart', desc: 'Restart PHP-FPM setelah perubahan konfigurasi' },
          { cmd: 'php -c /path/to/php.ini nama_file.php', desc: 'Jalankan PHP dengan file php.ini custom' },
        ]
      },
      {
        title: 'PHP :: TOOLS DEVELOPMENT',
        commands: [
          { cmd: 'php-cs-fixer fix .', desc: 'Auto-format kode PHP sesuai standar PSR (butuh php-cs-fixer)' },
          { cmd: 'phpcs --standard=PSR12 nama_file.php', desc: 'Cek style kode PHP berdasarkan standar PSR-12' },
          { cmd: 'phpcbf --standard=PSR12 nama_file.php', desc: 'Auto-fix pelanggaran coding standard PHP' },
          { cmd: 'phpstan analyse src/', desc: 'Static analysis — cari bug tanpa menjalankan kode (butuh phpstan)' },
          { cmd: 'psalm --show-info=false', desc: 'Static type checker alternatif dari Vimeo' },
          { cmd: 'php -d memory_limit=-1 vendor/bin/phpunit', desc: 'Jalankan PHPUnit tanpa batas memory' },
          { cmd: 'xdebug-cli nama_file.php', desc: 'Jalankan PHP dengan Xdebug untuk debugging step-by-step' },
        ]
      },
      {
        title: 'PHP :: SYMFONY FRAMEWORK',
        commands: [
          { cmd: 'composer create-project symfony/skeleton nama-project', desc: 'Buat project Symfony minimal' },
          { cmd: 'composer create-project symfony/website-skeleton nama-project', desc: 'Buat project Symfony lengkap (dengan Twig, Doctrine, dll)' },
          { cmd: 'php bin/console server:run', desc: 'Jalankan development server Symfony' },
          { cmd: 'php bin/console make:controller NamaController', desc: 'Buat Controller baru di Symfony' },
          { cmd: 'php bin/console make:entity NamaEntity', desc: 'Buat Entity (model database) baru' },
          { cmd: 'php bin/console make:migration', desc: 'Generate migration dari perubahan entity' },
          { cmd: 'php bin/console doctrine:migrations:migrate', desc: 'Terapkan migration ke database' },
          { cmd: 'php bin/console doctrine:database:create', desc: 'Buat database baru (dari konfigurasi .env)' },
          { cmd: 'php bin/console cache:clear', desc: 'Hapus cache Symfony' },
          { cmd: 'php bin/console debug:router', desc: 'Tampilkan daftar semua route Symfony' },
          { cmd: 'php bin/console debug:container', desc: 'Tampilkan semua service di service container' },
          { cmd: 'php bin/console make:form NamaForm', desc: 'Buat Form type baru' },
          { cmd: 'php bin/console make:voter NamaVoter', desc: 'Buat Security Voter untuk otorisasi' },
        ]
      },
      {
        title: 'PHP :: CODEIGNITER FRAMEWORK',
        commands: [
          { cmd: 'composer create-project codeigniter4/appstarter nama-project', desc: 'Buat project CodeIgniter 4 baru' },
          { cmd: 'php spark serve', desc: 'Jalankan development server CodeIgniter 4' },
          { cmd: 'php spark make:controller NamaController', desc: 'Buat Controller baru' },
          { cmd: 'php spark make:model NamaModel', desc: 'Buat Model baru' },
          { cmd: 'php spark make:migration NamaMigration', desc: 'Buat file migration baru' },
          { cmd: 'php spark migrate', desc: 'Jalankan migration yang belum dijalankan' },
          { cmd: 'php spark migrate:rollback', desc: 'Rollback migration terakhir' },
          { cmd: 'php spark db:seed NamaSeeder', desc: 'Jalankan seeder tertentu' },
          { cmd: 'php spark routes', desc: 'Tampilkan semua route yang terdaftar' },
          { cmd: 'php spark cache:clear', desc: 'Hapus cache aplikasi' },
          { cmd: 'php spark make:command NamaCommand', desc: 'Buat custom Spark command' },
        ]
      },
    ]
  }
];

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="ml-2 p-1 text-primary/40 hover:text-primary transition-colors flex-shrink-0"
      title="Copy command"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
    </button>
  );
}

function SectionBlock({ section }: { section: Section }) {
  const [open, setOpen] = useState(true);
  return (
    <div className="mb-4">
      <button
        className="w-full flex items-center gap-2 text-left text-xs font-bold text-accent tracking-widest py-2 px-3 border border-accent/20 hover:border-accent/50 hover:bg-accent/5 transition-all"
        onClick={() => setOpen(o => !o)}
      >
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        {section.title}
        <span className="ml-auto text-primary/30">[{section.commands.length} CMD]</span>
      </button>
      {open && (
        <div className="border border-t-0 border-accent/10 divide-y divide-primary/5">
          {section.commands.map((cmd, i) => (
            <div key={i} className="group px-3 py-2.5 hover:bg-primary/5 transition-colors">
              <div className="flex items-start gap-2">
                <span className="text-primary/30 text-xs mt-0.5 flex-shrink-0 w-5">{String(i + 1).padStart(2, '0')}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <code className="text-xs text-primary font-mono break-all leading-relaxed">{cmd.cmd}</code>
                    <CopyButton text={cmd.example || cmd.cmd} />
                  </div>
                  <p className="text-xs text-primary/50 mt-0.5 leading-relaxed">{cmd.desc}</p>
                  {cmd.example && cmd.example !== cmd.cmd && (
                    <div className="mt-1 flex items-center gap-1">
                      <span className="text-primary/30 text-[10px]">EX:</span>
                      <code className="text-[10px] text-accent/70 font-mono">{cmd.example}</code>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Commands() {
  const [activeLang, setActiveLang] = useState<string>('laravel');
  const [search, setSearch] = useState('');

  const lang = LANGUAGES.find(l => l.id === activeLang)!;

  const filteredSections = search.trim()
    ? lang.sections
        .map(section => ({
          ...section,
          commands: section.commands.filter(
            cmd =>
              cmd.cmd.toLowerCase().includes(search.toLowerCase()) ||
              cmd.desc.toLowerCase().includes(search.toLowerCase())
          )
        }))
        .filter(s => s.commands.length > 0)
    : lang.sections;

  const totalCmds = lang.sections.reduce((acc, s) => acc + s.commands.length, 0);

  return (
    <div className="space-y-6 pb-10">
      <header className="mb-6">
        <GlitchText text="// CMD_REF :: TERMINAL BIBLE" className="text-3xl text-primary mb-2" />
        <p className="text-primary/60 text-sm">Referensi lengkap perintah terminal untuk Laravel, Python, dan PHP.</p>
      </header>

      {/* Language Tabs */}
      <div className="flex gap-2 flex-wrap">
        {LANGUAGES.map(l => (
          <button
            key={l.id}
            onClick={() => setActiveLang(l.id)}
            className={`px-4 py-2 text-sm font-mono tracking-wider border transition-all ${
              activeLang === l.id
                ? 'border-current bg-current/10'
                : 'border-primary/20 text-primary/50 hover:text-primary hover:border-primary/40'
            }`}
            style={activeLang === l.id ? { color: l.color, borderColor: l.color } : {}}
          >
            &gt;_ {l.label}
          </button>
        ))}
      </div>

      {/* Language Info Bar */}
      <div className="flex items-center gap-4 flex-wrap text-xs text-primary/50 border-b border-primary/10 pb-3">
        <span style={{ color: lang.color }}>■ {lang.label}</span>
        <span>{lang.badge}</span>
        <span>{lang.sections.length} SECTIONS</span>
        <span>{totalCmds} TOTAL COMMANDS</span>
      </div>

      {/* Search */}
      <div className="flex items-center gap-2 border border-primary/30 px-3 py-2 focus-within:border-primary/60 transition-colors">
        <span className="text-primary/40 text-xs">SEARCH:~$</span>
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder={`filter ${lang.label} commands...`}
          className="flex-1 bg-transparent text-primary text-xs outline-none placeholder:text-primary/20 font-mono"
        />
        {search && (
          <button onClick={() => setSearch('')} className="text-primary/30 hover:text-primary text-xs">
            [CLEAR]
          </button>
        )}
      </div>

      {/* Sections */}
      <div>
        {filteredSections.length === 0 ? (
          <div className="text-center py-16 text-primary/30 text-sm font-mono">
            <p>// NO_MATCH_FOUND</p>
            <p className="mt-1 text-xs">Query "{search}" tidak ditemukan di {lang.label}</p>
          </div>
        ) : (
          filteredSections.map((section, i) => (
            <SectionBlock key={i} section={section} />
          ))
        )}
      </div>
    </div>
  );
}

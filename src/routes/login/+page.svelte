<script>
    import { goto } from '$app/navigation';
    import { Building2, Shield, Mail } from 'lucide-svelte';

    let email = $state('');
    let password = $state('');
    let rememberMe = $state(false);

    function handleLogin(e) {
        e.preventDefault();
        
        // Dummy login validation
        if (email === 'admin@gmail.com' && password === 'petro123') {
            localStorage.setItem('isLoggedIn', 'true');
            localStorage.setItem('username', 'Admin');
            goto('/');
        } else {
            alert('Email atau password salah! Coba admin@gmail.com / petro123');
        }
    }
</script>

<div class="relative min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-900 overflow-hidden font-sans">
    
    <!-- Decorative background blobs -->
    <div class="absolute top-0 left-0 w-[500px] h-[500px] bg-blue-100 dark:bg-blue-900/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 -translate-x-1/2 -translate-y-1/2"></div>
    <div class="absolute bottom-0 right-0 w-[600px] h-[600px] bg-indigo-100 dark:bg-indigo-900/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 translate-x-1/3 translate-y-1/3"></div>
    
    <div class="absolute top-6 left-8 text-xl font-bold text-slate-400 dark:text-slate-500">
        Login
    </div>

    <!-- Login Card -->
    <div class="relative z-10 w-full max-w-[1000px] flex flex-col md:flex-row bg-white dark:bg-slate-800 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] dark:shadow-none border border-slate-100 dark:border-slate-700 overflow-hidden mx-4 h-auto md:h-[600px]">
        
        <!-- Left Side (Branding) -->
        <div class="w-full md:w-[45%] bg-gradient-to-br from-[#1e3a8a] to-[#0f172a] text-white p-12 flex flex-col relative overflow-hidden">
            <!-- Glassy overlays -->
            <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
            
            <!-- Logo Section -->
            <div class="flex items-center gap-4 mb-20 relative z-10">
                <div class="w-12 h-12 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 backdrop-blur-sm p-1.5 shadow-sm">
                    <img src="/logo_pudak.png" alt="Logo PUDAK" class="h-full w-full object-contain" />
                </div>
                <div>
                    <h1 class="text-xl font-bold tracking-wide">PUDAK</h1>
                    <p class="text-[10px] text-blue-200 uppercase tracking-wider font-medium">Pusat Administrasi Komunitas & Lembaga</p>
                </div>
            </div>

            <!-- Big Text Content -->
            <div class="mt-auto mb-16 relative z-10">
                <h2 class="text-3xl font-black mb-2 tracking-tight">SISTEM PORTAL</h2>
                <h2 class="text-3xl font-black text-blue-300 tracking-tight">ADMINISTRASI</h2>
                <div class="w-24 h-1 bg-blue-500/50 mt-8 rounded-full"></div>
            </div>
        </div>

        <!-- Right Side (Form) -->
        <div class="w-full md:w-[55%] p-10 md:p-14 flex flex-col justify-center bg-white dark:bg-slate-800">
            <h2 class="text-2xl md:text-3xl font-bold text-slate-800 dark:text-white mb-2">Masuk ke Akun Anda</h2>
            <p class="text-sm text-slate-500 dark:text-slate-400 mb-8">Masukkan Email Google untuk mengakses portal administrasi.</p>

            <form onsubmit={handleLogin} class="space-y-5">
                <div class="space-y-1.5">
                    <label for="email" class="text-xs font-bold text-slate-600 dark:text-slate-300">Email Google</label>
                    <input 
                        type="email" 
                        id="email"
                        bind:value={email}
                        placeholder="admin@gmail.com"
                        class="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-slate-400 text-sm"
                        required
                    />
                </div>

                <div class="space-y-1.5">
                    <label for="password" class="text-xs font-bold text-slate-600 dark:text-slate-300">Kata Sandi</label>
                    <input 
                        type="password" 
                        id="password"
                        bind:value={password}
                        placeholder="••••••••••••"
                        class="w-full px-4 py-3 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700/50 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all placeholder-slate-400 text-sm tracking-widest"
                        required
                    />
                </div>

                <div class="flex items-center justify-between pt-1">
                    <label class="flex items-center gap-2 cursor-pointer group">
                        <input type="checkbox" bind:checked={rememberMe} class="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 bg-white dark:bg-slate-700" />
                        <span class="text-xs font-medium text-slate-600 dark:text-slate-400 group-hover:text-slate-800 dark:group-hover:text-slate-200 transition-colors">Ingat Saya</span>
                    </label>
                    <a href="#" class="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">Lupa kata sandi?</a>
                </div>

                <button type="submit" class="w-full bg-[#254290] hover:bg-[#1e3678] text-white font-bold py-3 px-4 rounded-lg transition-colors mt-2 text-sm">
                    Masuk
                </button>
            </form>

            <div class="mt-8 relative">
                <div class="absolute inset-0 flex items-center">
                    <div class="w-full border-t border-slate-200 dark:border-slate-700"></div>
                </div>
                <div class="relative flex justify-center text-xs">
                    <span class="px-3 bg-white dark:bg-slate-800 text-slate-400 font-medium">atau masuk dengan</span>
                </div>
            </div>

            <div class="grid grid-cols-2 gap-4 mt-6">
                <button class="flex items-center justify-center gap-2 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-slate-600 dark:text-slate-300 text-xs font-semibold">
                    <Mail size={16} /> Google
                </button>
                <button class="flex items-center justify-center gap-2 py-2.5 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors text-slate-600 dark:text-slate-300 text-xs font-semibold">
                    <Shield size={16} /> SSO Intranet
                </button>
            </div>

            <div class="mt-auto pt-8 text-center text-xs text-slate-500 dark:text-slate-400">
                <p>Admin? <a href="#" class="text-blue-600 hover:underline font-semibold">Hubungi IT Support</a></p>
            </div>
        </div>
    </div>

    <!-- Footer -->
    <div class="absolute bottom-6 w-full text-center px-4">
        <p class="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            Pusat Administrasi Komunitas & Lembaga (PUDAK) &bull; Terhubung dengan Database Pemkab Gresik & Komunitas Wilayah 2025
        </p>
    </div>
</div>

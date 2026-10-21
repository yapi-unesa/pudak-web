<script>
    import { User, Mail, Building, Phone, Save, LogOut } from 'lucide-svelte';
    import { goto } from '$app/navigation';

    let user = $state({
        name: 'Admin PUDAK',
        email: 'admin@gmail.com',
        role: 'Administrator Sistem',
        department: 'Bagian Komunitas & Lembaga',
        phone: '0812-3456-7890'
    });

    function handleSave(e) {
        e.preventDefault();
        alert('Profil berhasil diperbarui!');
    }

    function handleLogout() {
        if (confirm('Apakah Anda yakin ingin keluar dari akun?')) {
            goto('/login');
        }
    }
</script>

<div class="p-8 max-w-4xl mx-auto space-y-8">
    
    <div>
        <h1 class="text-2xl font-bold text-slate-800 dark:text-white">Profil Pengguna</h1>
        <p class="text-sm text-slate-500 dark:text-slate-400 mt-1">Kelola informasi pribadi dan preferensi akun Anda.</p>
    </div>

    <div class="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        
        <!-- Header / Cover -->
        <div class="h-32 bg-gradient-to-r from-blue-600 to-indigo-800 relative"></div>
        
        <!-- Avatar & Info -->
        <div class="px-8 pb-8 relative">
            <div class="flex flex-col sm:flex-row items-center sm:items-end gap-6 -mt-12 sm:-mt-16 mb-8">
                <div class="w-24 h-24 sm:w-32 sm:h-32 rounded-full border-4 border-white dark:border-slate-800 bg-slate-100 dark:bg-slate-700 flex items-center justify-center shadow-md">
                    <User size={48} class="text-slate-400 dark:text-slate-500" />
                </div>
                <div class="text-center sm:text-left flex-1 pb-2">
                    <h2 class="text-2xl font-bold text-slate-800 dark:text-white">{user.name}</h2>
                    <p class="text-sm font-medium text-slate-500 dark:text-slate-400">{user.role}</p>
                </div>
                <div class="pb-2">
                    <span class="px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-full border border-green-200 dark:border-green-800">Status: Aktif</span>
                </div>
            </div>

            <form onsubmit={handleSave} class="space-y-6">
                
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div class="space-y-2">
                        <label class="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Nama Lengkap</label>
                        <div class="relative">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <User size={16} class="text-slate-400" />
                            </div>
                            <input type="text" bind:value={user.name} class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Email</label>
                        <div class="relative">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Mail size={16} class="text-slate-400" />
                            </div>
                            <input type="email" bind:value={user.email} class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">Departemen</label>
                        <div class="relative">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Building size={16} class="text-slate-400" />
                            </div>
                            <input type="text" bind:value={user.department} class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="text-xs font-bold text-slate-600 dark:text-slate-400 uppercase tracking-wider">No. Telepon</label>
                        <div class="relative">
                            <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Phone size={16} class="text-slate-400" />
                            </div>
                            <input type="text" bind:value={user.phone} class="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm" />
                        </div>
                    </div>
                </div>

                <div class="pt-6 border-t border-slate-100 dark:border-slate-700 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <button
                        type="button"
                        onclick={handleLogout}
                        class="flex items-center gap-2 px-5 py-2.5 rounded-lg border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 font-bold text-sm transition-colors w-full sm:w-auto justify-center"
                    >
                        <LogOut size={16} />
                        <span>Keluar dari Akun (Logout)</span>
                    </button>

                    <button
                        type="submit"
                        class="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg transition-colors text-sm w-full sm:w-auto justify-center shadow-sm"
                    >
                        <Save size={16} />
                        <span>Simpan Perubahan</span>
                    </button>
                </div>
            </form>

        </div>
    </div>
</div>

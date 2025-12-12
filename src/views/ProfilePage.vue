<template>
  <ion-page>
    <ion-header :translucent="true">
      <ion-toolbar>
        <ion-title>Profil Saya</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="profile-header">
        <div class="avatar">
          {{ userStore.name.charAt(0).toUpperCase() }}
        </div>
        <div class="name-edit">
            <span class="name-label">Nama Panggilan</span>
            <div class="input-wrapper">
                <ion-input
                    v-model="editName"
                    @ionBlur="saveName"
                    class="name-input"
                    placeholder="Masukkan nama"
                ></ion-input>
                <ion-icon :icon="pencilOutline" class="edit-icon"></ion-icon>
            </div>
        </div>
      </div>

      <div class="settings-list">
        <!-- Appearance Section -->
        <div class="section-title">Tampilan</div>
        <div class="setting-card">
            <ion-item lines="none" class="setting-item">
                <ion-icon :icon="moonOutline" slot="start"></ion-icon>
                <ion-label>
                    <h2>Tema Gelap</h2>
                    <p>Gunakan tampilan Deep Green</p>
                </ion-label>
                <ion-toggle 
                    slot="end"
                    :checked="userStore.isDarkMode" 
                    @ionChange="toggleTheme"
                    color="secondary"
                ></ion-toggle>
            </ion-item>
        </div>

        <!-- Support Section -->
        <div class="section-title">Bantuan</div>
        <div class="setting-card">
            <ion-item button lines="none" class="setting-item" @click="showHelp">
                <ion-icon :icon="helpCircleOutline" slot="start"></ion-icon>
                <ion-label>
                    <h2>Pusat Bantuan</h2>
                    <p>Informasi penggunaan aplikasi</p>
                </ion-label>
                <ion-icon :icon="chevronForwardOutline" slot="end" class="arrow-icon"></ion-icon>
            </ion-item>
        </div>
      </div>

      <ion-alert
        :is-open="isHelpOpen"
        header="Bantuan HabitFan"
        message="Untuk menambahkan kebiasaan baru, tekan tombol (+) di halaman utama. Geser kebiasaan untuk mengedit atau menghapus. Cek statistik mingguan Anda di tab Statistik."
        :buttons="['Mengerti']"
        @didDismiss="isHelpOpen = false"
      ></ion-alert>

    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { 
    IonPage, IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonInput, IonIcon, IonToggle, IonAlert 
} from '@ionic/vue';
import { 
    pencilOutline, moonOutline, helpCircleOutline, 
    chevronForwardOutline 
} from 'ionicons/icons';
import { useUserStore } from '@/viewmodels/userStore';

const userStore = useUserStore();
const editName = ref('');
const isHelpOpen = ref(false);

const saveName = () => {
    if (editName.value.trim() !== '') {
        userStore.updateName(editName.value.trim());
    } else {
        editName.value = userStore.name; // Revert if empty
    }
};

const toggleTheme = () => {
    userStore.toggleTheme();
};

const showHelp = () => {
    isHelpOpen.value = true;
};

onMounted(async () => {
    await userStore.init();
    editName.value = userStore.name;
});
</script>

<style scoped>
ion-toolbar {
  --background: var(--app-header-gradient);
  --color: var(--app-text-primary);
}

ion-content {
  --background: var(--app-bg-gradient);
}

.profile-header {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 32px;
    padding-top: 24px;
}

.avatar {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--ion-color-primary) 0%, var(--ion-color-secondary) 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 3rem;
    font-weight: 800;
    color: #ffffff;
    box-shadow: 0 8px 24px rgba(46, 125, 50, 0.4);
    margin-bottom: 24px;
    border: 4px solid rgba(255,255,255,0.1);
}

.name-edit {
    width: 100%;
}

.name-label {
    color: var(--app-text-secondary);
    font-size: 0.9rem;
    margin-bottom: 8px;
    display: block;
    text-transform: uppercase;
    letter-spacing: 1px;
}

.input-wrapper {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
}

.name-input {
    text-align: center;
    font-size: 1.8rem;
    font-weight: 700;
    --color: var(--app-text-primary);
    --placeholder-color: var(--app-text-secondary);
    --padding-start: 0;
    --padding-end: 0;
    max-width: 200px;
}

.edit-icon {
    font-size: 1.2rem;
    color: var(--ion-color-secondary);
    opacity: 0.8;
}

.section-title {
    color: var(--app-text-secondary);
    font-size: 0.9rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 1px;
    margin: 0 0 12px 12px;
}

.settings-list {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.setting-card {
    background: var(--app-card-glass-bg);
    border-radius: 20px;
    overflow: hidden;
    border: var(--app-card-glass-border);
    backdrop-filter: blur(10px);
}

.setting-item {
    --background: transparent;
    --color: var(--app-text-primary);
    --padding-start: 16px;
    --padding-end: 16px;
    --padding-top: 12px;
    --padding-bottom: 12px;
}

.setting-item h2 {
    font-weight: 600;
    font-size: 1rem;
    margin-bottom: 4px;
}

.setting-item p {
    color: var(--app-text-secondary);
    font-size: 0.85rem;
}

.setting-item ion-icon[slot="start"] {
    color: var(--ion-color-primary);
    font-size: 1.5rem;
    margin-right: 16px;
}

.arrow-icon {
    color: var(--app-text-secondary);
    font-size: 1.2rem;
}

ion-alert {
    --backdrop-opacity: 0.6;
}
</style>

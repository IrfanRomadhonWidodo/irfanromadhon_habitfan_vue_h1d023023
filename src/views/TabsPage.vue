<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet></ion-router-outlet>
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home" href="/tabs/home">
          <ion-icon :icon="homeOutline" />
          <ion-label>Kebiasaan</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="stats" href="/tabs/stats">
          <ion-icon :icon="barChartOutline" />
          <ion-label>Statistik</ion-label>
        </ion-tab-button>

        <ion-tab-button tab="profile" href="/tabs/profile">
          <ion-icon :icon="personOutline" />
          <ion-label>Profil</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import { IonTabBar, IonTabButton, IonTabs, IonLabel, IonIcon, IonPage, IonRouterOutlet } from '@ionic/vue';
import { homeOutline, barChartOutline, personOutline } from 'ionicons/icons';
</script>

<style scoped>
ion-tab-bar {
  --border-top: none; 
   height: 60px;
   padding-bottom: 5px;
}

ion-tab-button {
  --color: var(--ion-tab-bar-color);
  --color-selected: var(--ion-tab-bar-color-selected);
}
</style>

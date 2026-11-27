<script setup>
import {ref,watch} from 'vue';import {useI18n} from 'vue-i18n';
import {CropHealthApi} from '../../infrastructure/crop-health-api.js';import {apiError} from '../../../shared/infrastructure/api-error.js';
const props=defineProps({plotId:{type:Number,required:true}});const emit=defineEmits(['imported']);const {t}=useI18n();
const start=ref('');const end=ref('');const busy=ref(false);const error=ref('');let revision=0;
watch(()=>props.plotId,()=>{revision++;error.value='';});
async function run(){if(busy.value||!start.value||!end.value)return;
if(start.value>end.value){error.value=t('integration.invalidDates');return;}const request=revision;busy.value=true;error.value='';
try{await new CropHealthApi().importObservation(props.plotId,new Date(start.value+'T00:00:00Z').toISOString(),new Date(end.value+'T23:59:59Z').toISOString());if(request===revision)emit('imported');}
catch(e){if(request===revision)error.value=apiError(e,t('integration.loadError')).message;}finally{busy.value=false;}}
</script>
<template><form class="import-form" @submit.prevent="run"><label for="sat-start">{{t('integration.startDate')}}</label><pv-input-text id="sat-start" v-model="start" type="date" required :disabled="busy"/>
<label for="sat-end">{{t('integration.endDate')}}</label><pv-input-text id="sat-end" v-model="end" type="date" required :disabled="busy"/>
<pv-button type="submit" icon="pi pi-cloud-download" :label="t('integration.importObservations')" :loading="busy"/>
<pv-message v-if="error" severity="error">{{error}}</pv-message></form></template>
<style scoped>.import-form{display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:16px;border:1px solid var(--sa-outline-variant);border-radius:16px}@media(max-width:640px){.import-form{align-items:stretch;flex-direction:column}}</style>

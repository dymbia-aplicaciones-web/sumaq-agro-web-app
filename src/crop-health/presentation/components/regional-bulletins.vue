<script setup>
import {ref,watch} from 'vue';
import {useI18n} from 'vue-i18n';
import {CropHealthApi} from '../../infrastructure/crop-health-api.js';
import {apiError} from '../../../shared/infrastructure/api-error.js';
const props=defineProps({region:{type:String,default:''},agronomistId:{type:Number,default:null}});
const {t}=useI18n();const api=new CropHealthApi();const items=ref([]);const title=ref('');const content=ref('');
const loading=ref(false);const busy=ref(false);const error=ref('');let revision=0;
watch(()=>props.region,async region=>{const request=++revision;items.value=[];error.value='';title.value='';content.value='';if(!region)return;loading.value=true;
try{const data=await api.getBulletinsByRegion(region);if(request===revision)items.value=data;}
catch(e){if(request===revision)error.value=apiError(e,t('integration.loadError')).message;}
finally{if(request===revision)loading.value=false;}},{immediate:true});
async function publish(){if(busy.value||!title.value.trim()||!content.value.trim()||!props.agronomistId)return;
const request=revision;busy.value=true;error.value='';try{const data=await api.publishBulletin({agronomistId:props.agronomistId,region:props.region,title:title.value,content:content.value});if(request===revision){items.value=[data,...items.value];title.value='';content.value='';}}
catch(e){if(request===revision)error.value=apiError(e,t('integration.saveError')).message;}finally{busy.value=false;}}
</script>
<template><section class="bulletins"><h2>{{t('integration.bulletins')}}</h2>
<pv-progress-bar v-if="loading" mode="indeterminate" style="height:4px"/>
<pv-message v-if="error" severity="error">{{error}}</pv-message>
<p v-if="!loading&&!error&&!items.length">{{t('integration.noBulletins')}}</p>
<pv-card v-for="item in items" :key="item.id"><template #title>{{item.title}}</template><template #subtitle>{{item.region}} · {{item.publishedAt?.slice(0,10)}}</template><template #content><p class="bulletin-content">{{item.content}}</p></template></pv-card>
<form v-if="agronomistId&&region" class="bulletin-form" @submit.prevent="publish">
<label for="bulletin-title">{{t('integration.title')}}</label><pv-input-text id="bulletin-title" v-model="title" required :disabled="busy"/>
<label for="bulletin-content">{{t('integration.content')}}</label><pv-textarea id="bulletin-content" v-model="content" required rows="4" :disabled="busy"/>
<pv-button type="submit" icon="pi pi-send" :label="t('integration.publish')" :loading="busy" :disabled="!title.trim()||!content.trim()"/>
</form></section></template>
<style scoped>.bulletins,.bulletin-form{display:flex;flex-direction:column;gap:16px}.bulletin-content{white-space:pre-line}.bulletin-form{padding:20px;border:1px solid var(--sa-outline-variant);border-radius:16px}</style>

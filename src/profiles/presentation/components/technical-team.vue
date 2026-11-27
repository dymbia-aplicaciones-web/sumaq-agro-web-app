<script setup>
import {ref, watch} from 'vue';
import {useI18n} from 'vue-i18n';
import {ProfilesApi} from '../../infrastructure/profiles-api.js';
import {apiError} from '../../../shared/infrastructure/api-error.js';
const props = defineProps({cooperativeId: {type: Number, default: null}});
const {t} = useI18n();
const api = new ProfilesApi();
const email = ref(''); const assignments = ref([]); const sent = ref([]);
const busy = ref(false); const loading = ref(false); const error = ref('');
const plotId = ref(null); const advisorId = ref(null); const editing = ref(null);
let revision = 0;
watch(() => props.cooperativeId, async id => {
 const request = ++revision; assignments.value=[]; sent.value=[]; error.value='';
 if (!id) return; loading.value=true;
 try { const data=await api.getAssignmentsByCooperative(id); if(request===revision) assignments.value=data; }
 catch(e){if(request===revision) error.value=apiError(e,t('integration.loadError')).message;}
 finally{if(request===revision) loading.value=false;}
}, {immediate:true});
async function invite(){
 if(busy.value || !props.cooperativeId || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) return;
 const request=revision; busy.value=true;error.value='';
 try {const item=await api.inviteAgronomist(props.cooperativeId,email.value);if(request===revision){sent.value=[item,...sent.value];email.value='';}}
 catch(e){if(request===revision)error.value=apiError(e,t('integration.saveError')).message;}
 finally{busy.value=false;}
}
async function assign(){
 if(busy.value || !props.cooperativeId || !Number.isSafeInteger(advisorId.value) || advisorId.value<1 || (!editing.value && (!Number.isSafeInteger(plotId.value) || plotId.value<1)))return;
 busy.value=true;error.value='';const request=revision;
 try{const {data}=editing.value
   ? await api.http.put(`/agronomist-assignments/${editing.value}`,{agronomistUserId:advisorId.value})
   : await api.http.post('/agronomist-assignments',{cooperativeId:props.cooperativeId,plotId:plotId.value,agronomistUserId:advisorId.value});
 if(request===revision){assignments.value=[...assignments.value.filter(x=>x.id!==data.id),data];editing.value=null;plotId.value=null;advisorId.value=null;}}
 catch(e){if(request===revision)error.value=apiError(e,t('integration.saveError')).message;}
 finally{busy.value=false;}
}
</script>
<template>
 <pv-card><template #title>{{t('integration.technicalTeam')}}</template><template #content>
  <pv-message v-if="!cooperativeId" severity="info">{{t('integration.registerCooperative')}}</pv-message>
  <template v-else>
   <form class="team-form" @submit.prevent="invite">
    <label for="team-email">{{t('integration.invitationEmail')}}</label>
    <pv-input-text id="team-email" v-model="email" type="email" required :disabled="busy"/>
    <pv-button type="submit" icon="pi pi-envelope" :label="t('integration.invite')" :loading="busy"/>
   </form>
   <pv-message severity="info">{{t('integration.invitationHistory')}}</pv-message>
   <p v-for="item in sent" :key="item.id">{{item.email}} · {{item.status}}</p>
   <h3>{{t('integration.assignments')}}</h3>
   <pv-progress-bar v-if="loading" mode="indeterminate" style="height:4px"/>
   <pv-data-table :value="assignments" data-key="id" responsive-layout="scroll">
    <pv-column field="plotId" :header="t('integration.plotId')"/>
    <pv-column field="agronomistUserId" :header="t('integration.advisorId')"/>
    <pv-column field="assignedAt" :header="t('integration.assignedAt')"/>
    <pv-column><template #body="{data}"><pv-button outlined :disabled="busy" :label="t('integration.reassign')" @click="editing=data.id;plotId=data.plotId;advisorId=data.agronomistUserId"/></template></pv-column>
    <template #empty>{{t('integration.noAssignments')}}</template>
   </pv-data-table>
   <form class="team-form" @submit.prevent="assign">
    <label for="team-plot">{{t('integration.plotId')}}</label><pv-input-number input-id="team-plot" v-model="plotId" :min="1" :disabled="busy || !!editing"/>
    <label for="team-advisor">{{t('integration.advisorId')}}</label><pv-input-number input-id="team-advisor" v-model="advisorId" :min="1" :disabled="busy"/>
    <pv-button type="submit" :loading="busy" :label="t(editing?'integration.reassign':'integration.assign')"/>
    <pv-button v-if="editing" text :label="t('common.cancel')" @click="editing=null;plotId=null;advisorId=null"/>
   </form>
  </template>
  <pv-message v-if="error" severity="error" role="alert">{{error}}</pv-message>
 </template></pv-card>
</template>
<style scoped>.team-form{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-block:20px}.team-form label{font-weight:600}@media(max-width:640px){.team-form{flex-direction:column;align-items:stretch}}</style>

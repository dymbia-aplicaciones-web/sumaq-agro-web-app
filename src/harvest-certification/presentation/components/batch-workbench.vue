<script setup>
import {computed,reactive,ref,watch} from 'vue';import {useI18n} from 'vue-i18n';
import {HarvestCertificationApi} from '../../infrastructure/harvest-certification-api.js';
import {ProfilesApi} from '../../../profiles/infrastructure/profiles-api.js';
import {apiError} from '../../../shared/infrastructure/api-error.js';
const props=defineProps({userId:{type:Number,required:true},members:{type:Array,default:()=>[]}});const emit=defineEmits(['changed']);
const {t}=useI18n();const api=new HarvestCertificationApi();const batches=ref([]);const cooperativeId=ref(null);const selected=ref(null);const busy=ref(false);const error=ref('');const certificate=ref(null);const lookup=ref('');const confirmRevoke=ref(false);
const operation=ref('register');let revision=0;
const schemas={register:['batchCode','memberId','plotId','cropType','harvestedOn'],weight:['grossWeightKg','tareKg'],sample:['sampleIdentifier','sampleWeightKg'],'potato-calibers':['firstPercentage','secondPercentage','thirdPercentage','pestDamagePercentage'],'coffee-cupping':['aroma','flavor','acidity','body','totalScore','fermentDefect'],issue:['certificateNumber']};
const form=reactive({});const fields=computed(()=>schemas[operation.value]);
const textFields=['batchCode','sampleIdentifier','certificateNumber'];
const labels=field=>t('integration.batchFields.'+field);
watch(operation,()=>{Object.keys(form).forEach(key=>delete form[key]);error.value='';});
const chosen=computed(()=>batches.value.find(x=>x.id===selected.value));
const operations=computed(()=>['register',...(chosen.value?.status==='PENDING' ? [chosen.value.netWeightKg==null?'weight':!chosen.value.sampleIdentifier?'sample':chosen.value.cropType==='ANDEAN_POTATO'?'potato-calibers':'coffee-cupping'] : chosen.value?.status==='GRADED'?['issue']:[])]);
async function reload(){const request=++revision;error.value='';try{const org=await new ProfilesApi().getCooperativeByDirector(props.userId);if(request!==revision)return;cooperativeId.value=org?.id??null;if(!org)return;const {data}=await api.getBatchesByCooperative(org.id);if(request===revision)batches.value=data;}catch(e){if(request===revision)error.value=apiError(e,t('integration.loadError')).message;}}
watch(()=>props.userId,()=>{batches.value=[];selected.value=null;certificate.value=null;void reload();},{immediate:true});
async function submit(){if(busy.value||!cooperativeId.value)return;busy.value=true;error.value='';const current=operation.value;
try{const payload=Object.fromEntries(fields.value.map(field=>[field,form[field]]));
if(current==='register'){
 if(!props.members.some(m=>m.id===payload.memberId&&m.plots.some(p=>p.id===payload.plotId)))throw new Error(t('integration.invalidMemberPlot'));
 await api.createBatch({...payload,cooperativeId:cooperativeId.value});
}else if(current==='issue'){const {data}=await api.createCertificate({certificateNumber:payload.certificateNumber,harvestBatchId:selected.value,issuedByUserId:props.userId});certificate.value=data;}
else {if(!chosen.value || !operations.value.includes(current))return;
 if(current==='weight'&&payload.grossWeightKg<=payload.tareKg)throw new Error(t('integration.invalidWeight'));
 if(current==='potato-calibers'&&Math.abs(payload.firstPercentage+payload.secondPercentage+payload.thirdPercentage-100)>0.01)throw new Error(t('integration.invalidPercentages'));
 if(current==='coffee-cupping')payload.fermentDefect=!!payload.fermentDefect;
 await api.recordEvaluationStep(selected.value,current,payload);}
 await reload();emit('changed');operation.value='register';
}catch(e){error.value=e.response?apiError(e,t('integration.saveError')).message:e.message;}finally{busy.value=false;}}
async function find(){if(busy.value||!lookup.value.trim())return;busy.value=true;error.value='';certificate.value=null;confirmRevoke.value=false;
try{certificate.value=await api.findCertificate(lookup.value.trim());}catch(e){error.value=apiError(e,t('integration.loadError')).message;}finally{busy.value=false;}}
async function revoke(){if(busy.value||!certificate.value||!confirmRevoke.value)return;busy.value=true;error.value='';try{certificate.value=await api.revokeCertificate(certificate.value.id);emit('changed');confirmRevoke.value=false;}catch(e){error.value=apiError(e,t('integration.saveError')).message;}finally{busy.value=false;}}
</script>
<template><pv-card><template #title>{{t('integration.batchWorkspace')}}</template><template #content>
<pv-message v-if="error" severity="error">{{error}}</pv-message>
<pv-message v-if="!cooperativeId" severity="info">{{t('integration.registerCooperative')}}</pv-message>
<template v-else>
<pv-data-table :value="batches" data-key="id" paginator :rows="5"><pv-column field="batchCode" :header="t('integration.batchFields.batchCode')"/><pv-column field="status" :header="t('integration.status')"/><pv-column field="netWeightKg" :header="t('integration.netWeight')"/><pv-column><template #body="{data}"><pv-button text :label="t('integration.select')" :disabled="busy" @click="selected=data.id;operation='register'"/></template></pv-column><template #empty>{{t('integration.noBatches')}}</template></pv-data-table>
<label for="batch-operation">{{t('integration.operation')}}</label><pv-select input-id="batch-operation" v-model="operation" :options="operations.map(value=>({value,label:t('integration.operations.'+value)}))" option-value="value" option-label="label" :disabled="busy"/>
<form class="batch-form" @submit.prevent="submit">
<template v-for="field in fields" :key="field"><label :for="'batch-'+field">{{labels(field)}}</label>
<pv-select v-if="field==='memberId'" v-model="form[field]" :input-id="'batch-'+field" :options="members" option-label="name" option-value="id" :disabled="busy"/>
<pv-select v-else-if="field==='plotId'" v-model="form[field]" :input-id="'batch-'+field" :options="members.find(m=>m.id===form.memberId)?.plots??[]" option-label="name" option-value="id" :disabled="busy"/>
<pv-select v-else-if="field==='cropType'" v-model="form[field]" :input-id="'batch-'+field" :options="['ANDEAN_POTATO','SPECIALTY_COFFEE']" :disabled="busy"/>
<pv-checkbox v-else-if="field==='fermentDefect'" v-model="form[field]" :input-id="'batch-'+field" binary :disabled="busy"/>
<pv-input-text v-else-if="textFields.includes(field)||field==='harvestedOn'" :id="'batch-'+field" v-model="form[field]" :type="field==='harvestedOn'?'date':'text'" :maxlength="40" required :disabled="busy"/>
<pv-input-number v-else :input-id="'batch-'+field" v-model="form[field]" :min="0" :max-fraction-digits="3" :disabled="busy"/>
</template><pv-button type="submit" :label="t('integration.save')" :loading="busy" :disabled="fields.some(f=>f!=='fermentDefect'&&(form[f]==null||form[f]===''))"/></form>
<form class="batch-lookup" @submit.prevent="find"><label for="certificate-lookup">{{t('integration.batchFields.certificateNumber')}}</label><pv-input-text id="certificate-lookup" v-model="lookup" required :disabled="busy"/><pv-button type="submit" icon="pi pi-search" :label="t('integration.search')" :loading="busy"/></form>
<pv-card v-if="certificate"><template #title>{{certificate.certificateNumber}}</template><template #content><p>{{certificate.status}} · {{certificate.qualityCategory}}</p>
<template v-if="certificate.status==='ACTIVE'"><label><pv-checkbox v-model="confirmRevoke" binary :disabled="busy"/> {{t('integration.confirmRevoke')}}</label><pv-button severity="danger" :label="t('integration.revoke')" :disabled="!confirmRevoke||busy" @click="revoke"/></template></template></pv-card>
</template></template></pv-card></template>
<style scoped>.batch-form{display:grid;grid-template-columns:1fr 2fr;gap:14px;margin-block:20px;align-items:center}.batch-lookup{display:flex;flex-wrap:wrap;gap:12px;align-items:center;margin-block:20px}@media(max-width:640px){.batch-form{grid-template-columns:1fr}.batch-lookup{flex-direction:column;align-items:stretch}}</style>

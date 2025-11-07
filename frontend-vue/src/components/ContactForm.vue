<template>
  <form @submit.prevent="save">
    <input v-model="form.name" placeholder="Nome" required/>
    <input v-model="form.email" placeholder="Email"/>
    <input v-model="form.phone" placeholder="Telefone"/>
    <input type="file" @change="onFileChange"/>
    <img v-if="preview" :src="preview" style="width:80px;height:80px;object-fit:cover"/>
    <button type="submit">Salvar</button>
    <button type="button" @click="$emit('close')">Cancelar</button>
  </form>
</template>

<script>
import api from '../services/api';
import { ref, watch } from 'vue';

export default {
  props:{ contact: Object },
  setup(props, { emit }){
    const form = ref({ name:'', email:'', phone:'', image:null });
    const preview = ref(null);

    watch(()=>props.contact, (c)=>{
      if(c){
        form.value = { name:c.name, email:c.email, phone:c.phone, image:null, id:c.id };
        preview.value = c.image_path ? `${import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'}/storage/${c.image_path}` : null;
      } else {
        form.value = { name:'', email:'', phone:'', image:null };
        preview.value = null;
      }
    }, { immediate:true });

    function onFileChange(e){
      const file = e.target.files[0];
      if(file){
        form.value.image = file;
        preview.value = URL.createObjectURL(file);
      }
    }

    async function save(){
      const fd = new FormData();
      fd.append('name', form.value.name);
      fd.append('email', form.value.email || '');
      fd.append('phone', form.value.phone || '');
      if(form.value.image) fd.append('image', form.value.image);

      if(form.value.id){
        await api.post(`/contacts/${form.value.id}?_method=PUT`, fd, { headers:{ 'Content-Type':'multipart/form-data' }});
      } else {
        await api.post('/contacts', fd, { headers:{ 'Content-Type':'multipart/form-data' }});
      }
      emit('saved');
      emit('close');
    }

    return { form, preview, onFileChange, save };
  }
}
</script>

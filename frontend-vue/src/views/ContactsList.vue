<template>
  <div>
    <header>
      <h1>Agenda</h1>
      <button @click="novo">Novo Contato</button>
      <button @click="logout">Logout</button>
    </header>

    <ContactForm v-if="showForm" @saved="fetch" @close="showForm=false" :contact="editingContact" />

    <div class="list">
      <div v-for="c in contacts" :key="c.id" class="card">
        <img :src="c.image_path ? `${apiBase}/storage/${c.image_path}` : 'https://via.placeholder.com/80'"/>
        <div>
          <h3>{{ c.name }}</h3>
          <p>{{ c.phone }}</p>
          <p>{{ c.email }}</p>
        </div>
        <div>
          <button @click="edit(c)">Editar</button>
          <button @click="del(c)">Excluir</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '../services/api';
import ContactForm from '../components/ContactForm.vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

export default {
  components:{ ContactForm },
  setup(){
    const contacts = ref([]);
    const showForm = ref(false);
    const editingContact = ref(null);
    const apiBase = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000';

    const router = useRouter();

    async function fetch(){
      const res = await api.get('/contacts');
      contacts.value = res.data;
    }

    function novo(){
      editingContact.value = null;
      showForm.value = true;
    }

    function edit(c){
      editingContact.value = {...c};
      showForm.value = true;
    }

    async function del(c){
      if(!confirm('Confirma exclusão?')) return;
      await api.delete(`/contacts/${c.id}`);
      fetch();
    }

    function logout(){
      localStorage.removeItem('token');
      router.push('/login');
    }

    fetch();
    return { contacts, showForm, editingContact, fetch, novo, edit, del, apiBase, logout };
  }
}
</script>

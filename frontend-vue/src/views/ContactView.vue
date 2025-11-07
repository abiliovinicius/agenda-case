<template>
  <div class="container">
    <!-- Barra superior com botão de logout -->
    <div class="top-bar">
      <h1 class="title">📒 Minha Agenda</h1>
      <button class="logout-btn" @click="logout">⎋ Sair</button>
    </div>

    <!-- Toast -->
    <transition name="fade">
      <div v-if="toastMessage" class="toast">{{ toastMessage }}</div>
    </transition>

    <!-- Grid de contatos -->
    <div class="contact-grid">
      <div v-for="contact in contacts" :key="contact.id" class="contact-card">
        <img
          :src="contact.image_path ? apiBase + '/storage/' + contact.image_path : defaultAvatar"
          alt="Foto"
          class="contact-avatar"
        />
        <div class="contact-info">
          <h3>{{ contact.name }}</h3>
          <p>{{ contact.phone }}</p>
          <p>{{ contact.email }}</p>
        </div>
        <div class="contact-actions">
          <button class="edit-btn" @click="openEditForm(contact)">✏️</button>
          <button class="delete-btn" @click="deleteContact(contact.id)">🗑️</button>
        </div>
      </div>
    </div>

    <!-- Botão flutuante -->
    <button class="fab" @click="openAddForm">＋</button>

    <!-- Modal (criar/editar) -->
    <div v-if="showForm" class="modal-overlay">
      <div class="modal">
        <h2>{{ editing ? 'Editar Contato' : 'Novo Contato' }}</h2>
        <form @submit.prevent="saveContact">
          <input v-model="form.name" type="text" placeholder="Nome" required />
          <input v-model="form.phone" type="text" placeholder="Telefone" required />
          <input v-model="form.email" type="email" placeholder="E-mail" required />
          <input type="file" @change="handleImageUpload" />
          <div class="modal-actions">
            <button type="submit">{{ editing ? 'Atualizar' : 'Salvar' }}</button>
            <button type="button" @click="closeForm">Cancelar</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import api from "../services/api";
const defaultAvatar = "/src/assets/avatar.png";

export default {
  data() {
    return {
      contacts: [],
      form: { name: "", phone: "", email: "", image: null },
      showForm: false,
      editing: false,
      editId: null,
      toastMessage: "",
      apiBase: "http://127.0.0.1:8000",
      defaultAvatar,
    };
  },
  methods: {
    async fetchContacts() {
      try {
        const res = await api.get("/contacts");
        this.contacts = res.data;
      } catch (err) {
        if (err.response?.status === 401) this.logout();
      }
    },
    openAddForm() {
      this.showForm = true;
      this.editing = false;
      this.form = { name: "", phone: "", email: "", image: null };
    },
    openEditForm(contact) {
      this.showForm = true;
      this.editing = true;
      this.editId = contact.id;
      this.form = {
        name: contact.name,
        phone: contact.phone,
        email: contact.email,
        image: null,
      };
    },
    closeForm() {
      this.showForm = false;
      this.editing = false;
      this.form = { name: "", phone: "", email: "", image: null };
    },
    handleImageUpload(event) {
      this.form.image = event.target.files[0];
    },
    async saveContact() {
      const formData = new FormData();
      formData.append("name", this.form.name);
      formData.append("phone", this.form.phone);
      formData.append("email", this.form.email);
      if (this.form.image) formData.append("image", this.form.image);

      if (this.editing) {
        await api.post(`/contacts/${this.editId}?_method=PUT`, formData);
        this.showToast("Contato atualizado com sucesso!");
      } else {
        await api.post("/contacts", formData);
        this.showToast("Contato criado com sucesso!");
      }

      this.closeForm();
      this.fetchContacts();
    },
    async deleteContact(id) {
      if (!confirm("Deseja excluir este contato?")) return;
      await api.delete(`/contacts/${id}`);
      this.contacts = this.contacts.filter((c) => c.id !== id);
      this.showToast("Contato excluído com sucesso!");
    },
    logout() {
      localStorage.removeItem("token");
      this.showToast("Sessão encerrada!");
      setTimeout(() => {
        this.$router.push("/login");
      }, 800);
    },
    showToast(message) {
      this.toastMessage = message;
      setTimeout(() => (this.toastMessage = ""), 2500);
    },
  },
  mounted() {
    this.fetchContacts();
  },
};
</script>

<style scoped>
.container {
  padding: 20px;
  font-family: "Inter", sans-serif;
}
.top-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}
.logout-btn {
  background: #e63946;
  color: #fff;
  border: none;
  padding: 8px 14px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 500;
  transition: background 0.3s, transform 0.2s;
}
.logout-btn:hover {
  background: #c53030;
  transform: scale(1.05);
}
.title {
  margin: 0;
  color: #222;
}
.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
}
.contact-card {
  background: #fff;
  border-radius: 16px;
  padding: 15px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  transition: transform 0.2s;
}
.contact-card:hover {
  transform: scale(1.02);
}
.contact-avatar {
  width: 60px;
  height: 60px;
  border-radius: 50%;
  object-fit: cover;
  margin-right: 15px;
}
.contact-info {
  flex-grow: 1;
}
.contact-info h3 {
  margin: 0;
  color: #333;
}
.contact-info p {
  margin: 3px 0;
  color: #666;
}
.contact-actions button {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 18px;
  margin-left: 5px;
  transition: transform 0.2s;
}
.contact-actions button:hover {
  transform: scale(1.2);
}
.edit-btn {
  color: #007bff;
}
.delete-btn {
  color: #e63946;
}
.fab {
  position: fixed;
  bottom: 25px;
  right: 25px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 50%;
  width: 60px;
  height: 60px;
  font-size: 28px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.3);
  cursor: pointer;
  transition: transform 0.2s, background 0.3s;
}
.fab:hover {
  transform: scale(1.1);
  background: #0056b3;
}
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
}
.modal {
  background: white;
  padding: 25px;
  border-radius: 12px;
  width: 90%;
  max-width: 400px;
}
.modal input {
  display: block;
  width: 100%;
  margin-bottom: 10px;
  padding: 10px;
  border-radius: 8px;
  border: 1px solid #ccc;
}
.modal-actions {
  display: flex;
  justify-content: space-between;
}
.modal-actions button {
  padding: 10px 15px;
  border-radius: 8px;
  border: none;
  cursor: pointer;
}
.modal-actions button[type="submit"] {
  background: #007bff;
  color: white;
}
.modal-actions button[type="button"] {
  background: #ddd;
}
.toast {
  position: fixed;
  top: 20px;
  right: 20px;
  background: #007bff;
  color: white;
  padding: 12px 18px;
  border-radius: 8px;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

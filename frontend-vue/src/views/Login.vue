<template>
  <div class="login-container">
    <div class="login-box">
      <h1 class="title">📞 Agenda Telefônica</h1>
      <p class="subtitle">Acesse sua conta</p>

      <form @submit.prevent="login">
        <div class="input-group">
          <input
            type="email"
            v-model="email"
            placeholder="E-mail"
            required
          />
        </div>

        <div class="input-group">
          <input
            type="password"
            v-model="password"
            placeholder="Senha"
            required
          />
        </div>

        <button type="submit" class="btn-login">
          Entrar
        </button>

        <p v-if="error" class="error">{{ error }}</p>
      </form>

      <footer class="footer">
        <small>Desenvolvido por <b>Abílio Vinícius</b></small>
      </footer>
    </div>
  </div>
</template>

<script>
import api from "../services/api";
import { ref } from "vue";
import { useRouter } from "vue-router";

export default {
  name: "LoginView",
  setup() {
    const email = ref("");
    const password = ref("");
    const error = ref("");
    const router = useRouter();

    async function login() {
      try {
        const response = await api.post("/login", {
          email: email.value,
          password: password.value,
        });

        const token = response.data.token;
        localStorage.setItem("token", token);
        router.push("/");
      } catch (err) {
        error.value = "E-mail ou senha inválidos";
      }
    }

    return { email, password, error, login };
  },
};
</script>

<style scoped>
.login-container {
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #4a90e2, #50c9c3);
  font-family: 'Segoe UI', sans-serif;
}

.login-box {
  background: white;
  padding: 2.5rem;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
  width: 320px;
  text-align: center;
  animation: fadeIn 0.8s ease;
}

.title {
  color: #4a90e2;
  margin-bottom: 0.5rem;
}

.subtitle {
  color: #666;
  margin-bottom: 2rem;
  font-size: 0.95rem;
}

.input-group {
  margin-bottom: 1rem;
}

input {
  width: 100%;
  padding: 0.8rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 0.9rem;
  outline: none;
  transition: border-color 0.2s ease;
}

input:focus {
  border-color: #4a90e2;
}

.btn-login {
  width: 100%;
  background: #4a90e2;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 0.9rem;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.3s ease;
}

.btn-login:hover {
  background: #357abd;
}

.error {
  color: #d63031;
  margin-top: 1rem;
  font-size: 0.9rem;
}

.footer {
  margin-top: 2rem;
  font-size: 0.8rem;
  color: #999;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>

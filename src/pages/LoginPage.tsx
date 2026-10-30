import { useState } from "react";
import { authService } from "../services/auth.service";
import { CadastroPage } from "./CadastroPage";

type Props = {
  onLoginSuccess: () => void;
};

export function LoginPage({
  onLoginSuccess,
}: Props) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  const [mostrarCadastro, setMostrarCadastro] =
    useState(false);

  async function handleLogin(
    e: React.FormEvent<HTMLFormElement>,
  ) {
    e.preventDefault();

    try {
      setErro("");

      const response =
        await authService.login(
          email,
          senha,
        );

      console.log(
        "LOGIN SUCESSO",
        response,
      );

      onLoginSuccess();
    } catch (err) {
      const error = err as Error;

      setErro(error.message);

      console.error(
        "LOGIN ERRO:",
        error.message,
      );
    }
  }

  if (mostrarCadastro) {
    return (
      <CadastroPage
        voltar={() =>
          setMostrarCadastro(false)
        }
      />
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Cinzas de Eldrhaven</h1>

        <p>
          Entre para continuar sua
          aventura.
        </p>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Digite seu email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            required
          />

          <input
            type="password"
            placeholder="Digite sua senha"
            value={senha}
            onChange={(e) =>
              setSenha(e.target.value)
            }
            required
          />

          {erro && (
            <div className="error-box">
              {erro}
            </div>
          )}

          <button type="submit">
            Entrar
          </button>
        </form>

        <p className="auth-link">
          Não tem cadastro?{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setMostrarCadastro(true);
            }}
          >
            Faça o seu agora
          </a>
        </p>
      </div>
    </div>
  );
}

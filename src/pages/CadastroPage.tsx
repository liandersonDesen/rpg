import { useState } from "react";
import { authService } from "../services/auth.service";

type Props = {
  voltar: () => void;
};

export function CadastroPage({
  voltar,
}: Props) {
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  async function handleCadastro(
    e: React.FormEvent<HTMLFormElement>,
  ) {
    e.preventDefault();

    try {
      setErro("");

      const response =
        await authService.cadastrar(
          email,
          senha,
        );

      console.log(
        "CADASTRO SUCESSO:",
        response,
      );

      alert(
        "Conta criada com sucesso!"
      );

      voltar();
    } catch (err) {
      const error = err as Error;

      setErro(error.message);

      console.error(
        "CADASTRO ERRO:",
        error.message,
      );
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Criar Conta</h1>

        <form
          onSubmit={handleCadastro}
        >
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
            minLength={10}
            maxLength={128}
            required
          />

          <small>
            A senha deve ter entre
            10 e 128 caracteres.
          </small>

          {erro && (
            <div className="error-box">
              {erro}
            </div>
          )}

          <button type="submit">
            Cadastrar
          </button>
        </form>

        <p className="auth-link">
          Já possui uma conta?{" "}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              voltar();
            }}
          >
            Entrar
          </a>
        </p>
      </div>
    </div>
  );
}

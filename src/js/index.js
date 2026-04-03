document.addEventListener
    ("DOMContentLoaded", function () {
        /* para testar = console.log("carregou");*/
        // Objetivo:
        // Enviar um texto de um formulário para uma API do n8n e exibir o resultado o código html, css e colocar a animação no fundo da tela do site.
        // 7. Remover o indicador de carregamento após o recebimento da resposta.
        function setloading(isloading) {
            const buttonSpan = document.querySelector(".btn-magic span")
            if (isloading) {
                buttonSpan.innerHTML = "Gerando Background ..."
            } else {
                buttonSpan.innerHTML = "Gerando Background Mágico"
            }
        }
        function applyGeneratedPreview(html, css) {
            const preview = document.getElementById("preview-section");
            //Exibe o card de preview (pode ter estado 'display: none' antes da primeira geração).
            preview.style.display = "block";
            //Interpreta a string com markup e rederiza o fundo dentro do card.
            preview.innerHTML = html;

            //Estilos da geração anterior ficam em um <style id="dynamic-style">; removemos para não empilhar CSS.
            const previousStyle = document.getElementById("dynamic-style");
            if (previousStyle) previousStyle.remove();
            if (css) {
                //Novo bloco de estilo no <head>: aplica os CSS na página inteira (incluindo o preview).
                const styleElement = document.createElement("style");
                styleElement.id = "dynamic-style"; //mesmo id para localizar e remover na próxima vez 
                styleElement.textContent = css;
                document.head.appendChild(styleElement);

            }
        }
        // Passos:
        // 1. No JavaScript, pegar o evento de submit do formulário para evitar o recarregamento da página.
        const form = document.querySelector(".form-group");
        const textarea = document.getElementById("description");

        form.addEventListener("submit", async function (event) {
            event.preventDefault();
            /*teste submit = console.log("submeteu form");*/

            // 2. Obter o valor digitado pelo usuário no campo de texto.
            const description = textarea.value.trim();
            if (!description) {
                return;
            }

            // 3. Exibir um indicador de carregamento enquanto a requisição está sendo processada.
            setloading(true)    /*estou chamando a função*/

            // 4. Fazer uma requisição HTTP (POST) para a API do n8n, enviando o texto do formulário no corpo da requisição em formato JSON.
            try {
                const response = await fetch("https://dansounegocios.app.n8n.cloud/webhook/0fcb1d77-5b75-4662-8c5c-fc179c7b8788", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ description }),
                });

                // 5. Receber a resposta da API do n8n (esperando um JSON com o código HTML/CSS do background).
                if (!response.ok) {
                    const errText = await response.text();
                    throw new Error(`API retornou status ${response.status}: ${errText}`);
                }

                const raw = await response.text();
                if (!raw) {
                    throw new Error('Resposta vazia recebida da API');
                }

                // Limpa wrappers Markdown que o n8n pode enviar: ```json ... ```
                const cleaned = raw
                    .trim()
                    .replace(/^```\s*json\s*/i, '')
                    .replace(/\s*```$/i, '');

                let data;
                try {
                    data = JSON.parse(cleaned);
                } catch (parseError) {
                    console.error('JSON inválido recebido (bruto):', raw);
                    console.error('JSON inválido recebido (limpo):', cleaned);
                    throw new Error('JSON inválido retornado pela API. Verifique o fluxo n8n e a resposta do webhook.');
                }

                console.log('Resposta JSON parseada:', data);

                const htmlCode = document.getElementById("html-code");
                const cssCode = document.getElementById("css-code");

                htmlCode.textContent = data.html || "";
                cssCode.textContent = data.css || "";

                applyGeneratedPreview(data.html, data.css);
            } catch (error) {
                console.log(error);
            } finally {
                setloading(false);
            }
        });

        // 3. Exibir um indicador de carregamento enquanto a requisição está sendo processada.
        // 6. Se a resposta for válida, exibir o código HTML/CSS retornado na tela:
        //    - Mostrar o HTML e CSS gerado em uma área de preview.
        //    - Inserir o CSS retornado dinamicamente na página para aplicar o background.
    });
document.addEventListener("DOMContentLoaded", () => {
    const urlAPI = "/api/curriculo";

    // Executa a requisição assíncrona ao Flask
    fetch(urlAPI)
        .then(response => response.json())
        .then(data => {
            // Insere os dados recebidos nos elementos HTML
            document.getElementById("nome").innerText = data.nome;
            document.getElementById("ocupacao").innerText = data.ocupacao;
            document.getElementById("endereco").innerText = data.endereco;
            document.getElementById("educacao").innerText = data.educacao;

            // Remove a classe hidden para ativar a animação do CSS
            const card = document.getElementById("curriculo-card");
            card.classList.remove("hidden");
        })
        .catch(error => {
            console.error("Erro ao buscar dados do currículo:", error);
            document.getElementById("nome").innerText = "Erro ao carregar dados.";
        });
});

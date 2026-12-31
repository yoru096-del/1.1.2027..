document.addEventListener("DOMContentLoaded", () => {
    const SUPABASE_URL =
        "https://hpuhzojpoprmshynfbuk.supabase.co";

    const SUPABASE_ANON_KEY =
        "sb_publishable_HKZiu57yuEZ1in7ytDC7Mg_5mb34Ef_";

    const form = document.getElementById("heartForm");
    const submitButton = document.getElementById("submitButton");
    const statusMessage = document.getElementById("statusMessage");
    const openLetterButton = document.getElementById("openLetterButton");

    const supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_ANON_KEY
    );

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        submitButton.disabled = true;
        submitButton.textContent = "Sending your words…";
        statusMessage.textContent =
            "Please wait while your answers are being saved.";

        const answers = {};

        for (let i = 1; i <= 10; i++) {
            answers[`question_${i}`] =
                form.elements[`question_${i}`].value.trim();
        }

        try {
            const { error } = await supabaseClient
                .from("heart_game_answers")
                .insert([{ answers }]);

            if (error) throw error;

            statusMessage.textContent =
                "Your words have been saved. Thank you for sharing them ♡";

            submitButton.hidden = true;
            openLetterButton.hidden = false;

        } catch (error) {
            console.error("Supabase error:", error);

            statusMessage.textContent =
                "We couldn't save your answers. Please check your connection and try again.";

            submitButton.disabled = false;
            submitButton.textContent = "Send Your Words ♡";
        }
    });

    openLetterButton.addEventListener("click", () => {
        window.location.href = "letter.html";
    });
});
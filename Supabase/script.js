const SUPABASE_URL = "https://olwsxbbwwghgbvlyivqf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9sd3N4YmJ3d2doZ2J2bHlpdnFmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTg4NjY0MzksImV4cCI6MjA3NDQ0MjQzOX0.ggANoL8pZ08doQAfEjOII5_JbwWqhuAFcbu3UbCIht4";
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

document.addEventListener('DOMContentLoaded', () => {
  const imageUpload = document.getElementById('imageUpload');
  const promptInput = document.getElementById('promptInput');
  const generateBtn = document.getElementById('generateBtn');
  const loadingIndicator = document.getElementById('loadingIndicator');
  const responseArea = document.getElementById('responseArea');
  const responseText = document.getElementById('responseText');
  const imagePreview = document.getElementById('imagePreview');
  const previewImage = document.getElementById('previewImage');
  const messageBox = document.getElementById('messageBox');
  const chatBox = document.getElementById('chatBox');

  let base64Image = null;
  let uploadedFile = null;

  function showMessage(message, type) {
    messageBox.textContent = message;
    messageBox.className = 'p-4 rounded-lg text-sm text-center mt-4';
    if (type === 'error') messageBox.classList.add('bg-red-100', 'text-red-700');
    else if (type === 'success') messageBox.classList.add('bg-green-100', 'text-green-700');
    else messageBox.classList.add('bg-blue-100', 'text-blue-700');
    messageBox.classList.remove('hidden');
  }

  function appendMessage(userMsg, botMsg, imageUrl) {
    const messageDiv = document.createElement("div");
    messageDiv.classList.add("chat-message");
    messageDiv.innerHTML = `
      <p><strong>You:</strong> ${userMsg}</p>
      ${botMsg ? `<p><strong>Bot:</strong> ${botMsg}</p>` : ""}
      ${imageUrl ? `<img src="${imageUrl}" width="150">` : ""}
      <hr>
    `;
    chatBox.appendChild(messageDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  async function loadChatHistory() {
    try {
      const { data, error } = await supabase
        .from("chatbot_conversations")
        .select("*")
        .order("created_at", { ascending: true });

      if (error) throw error;

      chatBox.innerHTML = "";
      data.forEach(item => appendMessage(item.user_message, item.bot_response, item.image_url));
    } catch (err) {
      console.error("Error loading chat history:", err.message);
    }
  }

  imageUpload.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    uploadedFile = file;
    const reader = new FileReader();
    reader.onload = (e) => {
      base64Image = e.target.result.split(',')[1];
      previewImage.src = e.target.result;
      imagePreview.classList.remove('hidden');
      showMessage('Image uploaded successfully.', 'success');
    };
    reader.readAsDataURL(file);
  });

  // Upload image to Supabase Storage
  async function uploadImageToSupabase(file) {
    if (!file) return null;
    const fileName = `${Date.now()}_${file.name}`;
    const { data, error } = await supabase.storage.from("images").upload(fileName, file);
    if (error) {
      console.error("Supabase upload error:", error);
      showMessage("Image upload failed.", "error");
      return null;
    }
    const { data: urlData } = supabase.storage.from("images").getPublicUrl(fileName);
    return urlData.publicUrl;
  }

  // Save conversation in Supabase
  async function saveConversation(userMsg, botMsg, imageUrl) {
    const { data, error } = await supabase.from("chatbot_conversations")
      .insert([{ user_message: userMsg, bot_response: botMsg, image_url: imageUrl }]);
    if (error) console.error("DB insert error:", error);
  }

  // Generate response
  generateBtn.addEventListener('click', async () => {
    const prompt = promptInput.value.trim();
    if (!prompt) return showMessage('Enter a prompt.', 'error');
    if (!base64Image) return showMessage('Upload an image first.', 'error');

    generateBtn.disabled = true;
    loadingIndicator.classList.remove('hidden');
    responseArea.classList.add('hidden');
    responseText.textContent = '';
    messageBox.classList.add('hidden');

    try {
      // Upload image to Supabase
      const imageUrl = await uploadImageToSupabase(uploadedFile);

      // Gemini API call
      const payload = {
        contents: [{
          role: "user",
          parts: [
            { text: prompt },
            { inlineData: { mimeType: "image/png", data: base64Image } }
          ]
        }]
      };
      const apiKey = ""; // Add your Gemini API key
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
      const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });

      if (!response.ok) throw new Error(`API error: ${response.status}`);
      const result = await response.json();
      const generatedText = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (generatedText) {
        responseText.innerHTML = generatedText.replace(/\n/g, '<br>');
        responseArea.classList.remove('hidden');

        // Save and append chat in real-time
        await saveConversation(prompt, generatedText, imageUrl);
        appendMessage(prompt, generatedText, imageUrl);
      } else throw new Error('No text generated.');
    } catch (error) {
      showMessage(`Error: ${error.message}`, 'error');
      console.error(error);
    } finally {
      generateBtn.disabled = false;
      loadingIndicator.classList.add('hidden');
      promptInput.value = "";
      uploadedFile = null;
      base64Image = null;
      previewImage.src = "";
      imagePreview.classList.add('hidden');
    }
  });

  // Load chat history on page load
  loadChatHistory();
});

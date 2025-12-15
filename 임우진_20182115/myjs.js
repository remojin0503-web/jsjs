let name = prompt("이름을 알려주세요!", "Guest");
if (name) {
    document.getElementById("title").innerText = name + "님의 감정 분석기";
}

const quotes = [
    "😊 웃음은 가장 좋은 약이다.",
    "💧 눈물 뒤에는 무지개가 뜬다.",
    "☕ 평온함이 진정한 행복이다.",
    "🔥 화를 내면 나만 손해다. 릴랙스!",
    "✨ 놀라운 일은 매일 일어난다.",
    "💤 잠이 보약이다. 푹 자자!"
];
document.getElementById("date-container").innerText = "접속 시간: " + new Date().toLocaleString();

const URL = "./my_model/";
let model, resultBox, total;

window.onload = function () {
    init();
};

async function init() {
    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    try {
        model = await tmImage.load(modelURL, metadataURL);
        total = model.getTotalClasses();
        resultBox = document.getElementById("label-container");
        resultBox.innerHTML = "";
        console.log("모델 로딩 성공");
    } catch (e) {
        console.error(e);
    }
}

function uploadImage(input) {
    if (input.files && input.files[0]) {
        var reader = new FileReader();
        reader.onload = function (e) {
            const img = document.getElementById('face-image');
            img.src = e.target.result;
            img.style.display = "inline-block";
            document.getElementById('predict-btn').style.display = "inline-block";

            document.getElementById("result-emoji").innerText = "😐";
            document.getElementById("quote-container").innerText = "분석 버튼을 눌러보세요!";
            document.getElementById("label-container").innerHTML = "";
            document.body.style.backgroundColor = "#fce4ec";
        };
        reader.readAsDataURL(input.files[0]);
    }
}

async function predict() {
    if (!model) {
        return;
    }

    var image = document.getElementById("face-image");
    const prediction = await model.predict(image, false);

    let max = 0;
    let result = "";

    resultBox.innerHTML = "";

    for (let i = 0; i < total; i++) {
        let className = prediction[i].className;
        let korName = className;

        if (className === "Happy" || className === "happy") korName = "기쁨";
        else if (className === "Sad" || className === "sad") korName = "슬픔";
        else if (className === "Neutral" || className === "neutral") korName = "무표정";
        else if (className === "Angry" || className === "angry") korName = "화남";
        else if (className === "Surprised" || className === "surprised") korName = "놀람";
        else if (className === "Sleepy" || className === "sleepy") korName = "졸림";

        const text = korName + ": " + (prediction[i].probability * 100).toFixed(1) + "%";

        const div = document.createElement("div");
        div.innerHTML = text;
        resultBox.appendChild(div);

        if (prediction[i].probability > max) {
            max = prediction[i].probability;
            result = prediction[i].className;
        }
    }

    const body = document.body;
    const emoji = document.getElementById("result-emoji");
    const quoteText = document.getElementById("quote-container");

    if (result === "Happy" || result === "happy") {
        body.style.backgroundColor = "#FFF3CD";
        emoji.innerHTML = "😄";
        quoteText.innerText = quotes[0];
    } else if (result === "Sad" || result === "sad") {
        body.style.backgroundColor = "#E2E3E5";
        emoji.innerHTML = "😢";
        quoteText.innerText = quotes[1];
    } else if (result === "Angry" || result === "angry") {
        body.style.backgroundColor = "#F8D7DA";
        emoji.innerHTML = "😡";
        quoteText.innerText = quotes[3];
    } else if (result === "Surprised" || result === "surprised") {
        body.style.backgroundColor = "#D1ECF1";
        emoji.innerHTML = "😲";
        quoteText.innerText = quotes[4];
    } else if (result === "Sleepy" || result === "sleepy") {
        body.style.backgroundColor = "#E2D9F3";
        emoji.innerHTML = "😴";
        quoteText.innerText = quotes[5];
    } else {
        body.style.backgroundColor = "white";
        emoji.innerHTML = "😐";
        quoteText.innerText = quotes[2];
    }
}

function addList() {
    const emoji = document.getElementById("result-emoji").innerText;
    const label = document.getElementById("label-container").innerText;

    if (emoji === "😐" && label === "") {
        alert("먼저 감정을 분석해주세요!");
        return;
    }

    const list = document.getElementById("record-list");
    const li = document.createElement("li");

    li.style.borderBottom = "1px solid #eee";
    li.style.padding = "10px";
    li.style.color = "#555";
    li.innerText = emoji + " (" + new Date().toLocaleTimeString() + ")";
    li.title = "클릭하면 삭제됩니다";
    li.style.cursor = "pointer";

    li.onclick = function () {
        list.removeChild(li);
    };

    list.appendChild(li);
}

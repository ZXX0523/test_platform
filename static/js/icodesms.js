function getEnv() {
    var radios = document.getElementById("choose_env").getElementsByTagName("input");
    for (var i = 0; i < radios.length; i++) {
        if (radios[i].checked) return radios[i].value;
    }
    return "";
}

// 只保留数字，最多11位
function limitPhone(input) {
    input.value = input.value.replace(/\D/g, "").slice(0, 11);
    var err = document.getElementById("phoneError");
    if (err) err.style.display = "none";
}

function setResult(state, text) {
    var box = document.getElementById("result");
    box.className = state;          // "" / "is-loading" / "is-success" / "is-error"
    box.innerText = text;
}

function getSms() {
    var phone = document.getElementById("phone").value.trim();
    var err = document.getElementById("phoneError");
    if (!/^\d{11}$/.test(phone)) {
        if (err) err.style.display = "inline";
        document.getElementById("phone").focus();
        return;
    }

    var btn = document.getElementById("selectSms");
    var mask = document.getElementById("pageMask");
    btn.disabled = true;
    btn.classList.add("is-loading");
    if (mask) mask.classList.add("show");
    setResult("is-loading", "正在查询验证码，请稍候");

    var url = "/icode_sms/icode/getsms?choose_env=" + encodeURIComponent(getEnv()) +
        "&phone=" + encodeURIComponent(phone);
    var httpRequest = new XMLHttpRequest();
    httpRequest.open("GET", url, true);
    httpRequest.onreadystatechange = function () {
        if (httpRequest.readyState !== 4) return;
        btn.disabled = false;
        btn.classList.remove("is-loading");
        if (mask) mask.classList.remove("show");
        if (httpRequest.status === 200) {
            setResult("is-success", httpRequest.responseText);
        } else {
            setResult("is-error", "请求失败（HTTP " + httpRequest.status + "）");
        }
    };
    httpRequest.onerror = function () {
        btn.disabled = false;
        btn.classList.remove("is-loading");
        if (mask) mask.classList.remove("show");
        setResult("is-error", "网络异常，请检查服务是否启动");
    };
    httpRequest.send();
}

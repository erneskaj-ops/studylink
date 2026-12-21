const $ = id => document.getElementById(id);

const KEY = "studylink-tasks";

let tasks = [];
let filter = "all";

try {

    const raw = localStorage.getItem(KEY);

    if (raw !== null) {

        const parsed = JSON.parse(raw);

        if (
            !Array.isArray(parsed) ||
            !parsed.every(t =>
                t &&
                typeof t.id === "string" &&
                typeof t.title === "string" &&
                typeof t.done === "boolean"
            )
        ) {
            throw new Error();
        }

        tasks = parsed;

    }

} catch (error) {

    $("storageNotice").textContent =
        "Сақталған деректер оқылмады. Бос тізім ашылды.";

}


function save() {

    try {

        localStorage.setItem(
            KEY,
            JSON.stringify(tasks)
        );

    } catch (error) {

        $("storageNotice").textContent =
            "Деректерді сақтау мүмкін болмады.";

    }

}


function counts() {

    $("total").textContent = tasks.length;

    $("activeCount").textContent =
        tasks.filter(t => !t.done).length;

    $("doneCount").textContent =
        tasks.filter(t => t.done).length;

}


function render() {

    const list = $("taskList");

    list.replaceChildren();

    const shown = tasks.filter(t => {

        if (filter === "all") {
            return true;
        }

        if (filter === "done") {
            return t.done;
        }

        return !t.done;

    });

    for (const task of shown) {

        const li = document.createElement("li");

        const label = document.createElement("label");

        const check = document.createElement("input");

        const text = document.createElement("span");

        const del = document.createElement("button");

        check.type = "checkbox";

        check.checked = task.done;

        text.textContent = task.title;

        label.classList.toggle(
            "completed",
            task.done
        );

        check.addEventListener("change", () => {

            task.done = check.checked;

            save();

            label.classList.toggle(
                "completed",
                task.done
            );

            if (filter !== "all") {
                render();
            } else {
                counts();
            }

        });

        label.append(check, text);

        del.textContent = "Жою";

        del.setAttribute(
            "aria-label",
            task.title + " — жою"
        );

        del.onclick = () => {

            tasks = tasks.filter(
                t => t.id !== task.id
            );

            save();

            render();

        };

        li.append(label, del);

        list.append(li);

    }

    $("empty").textContent =
        shown.length
            ? ""
            : "Бұл тізімде тапсырма жоқ.";

    counts();

}


$("taskForm").onsubmit = event => {

    event.preventDefault();

    const title = $("taskInput").value.trim();

    if (!title || Array.from(title).length > 80) {

        $("error").textContent =
            "Тапсырма атауы 1–80 таңбадан тұруы керек.";

        $("taskInput").setAttribute(
            "aria-invalid",
            "true"
        );

        return;

    }

    $("error").textContent = "";

    $("taskInput").removeAttribute("aria-invalid");

    tasks.push({

        id: crypto.randomUUID(),

        title: title,

        done: false

    });

    save();

    $("taskInput").value = "";

    setFilter("all");

    $("taskInput").focus();

};


function setFilter(value) {

    filter = value;

    document.querySelectorAll("[data-filter]")
        .forEach(button => {

            button.setAttribute(
                "aria-pressed",
                String(button.dataset.filter === value)
            );

        });

    render();

}


document.querySelectorAll("[data-filter]")
    .forEach(button => {

        button.onclick = () => {

            setFilter(button.dataset.filter);

        };

    });


function network() {

    $("network").textContent = navigator.onLine
        ? "Желіде"
        : "Желіге қосылмаған";

    $("network").classList.toggle(
        "offline",
        !navigator.onLine
    );

}

window.addEventListener("online", network);

window.addEventListener("offline", network);

network();


let signedOut = false;

try {

    signedOut =
        localStorage.getItem("studylink-logout") === "yes";

    $("username").textContent =
        localStorage.getItem("studylink-name") || "бека";

} catch (error) {

    $("username").textContent = "бека";

}


function route() {

    let id = location.hash.slice(1) || "home";

    const pages = [
        "home",
        "schedule",
        "grades",
        "library",
        "tasks"
    ];

    if (signedOut) {

        id = "login";

    } else if (!pages.includes(id)) {

        id = "home";

    }

    document.querySelectorAll(".page")
        .forEach(page => {

            page.hidden = page.id !== id;

        });

    document.querySelectorAll("nav a")
        .forEach(link => {

            const active = link.hash === "#" + id;

            link.classList.toggle(
                "current",
                active
            );

            if (active) {

                link.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                link.removeAttribute("aria-current");

            }

        });

    $("nav").classList.remove("open");

    $("menu").setAttribute(
        "aria-expanded",
        "false"
    );

    $("logout").hidden = signedOut;

}


window.addEventListener("hashchange", route);


$("menu").onclick = () => {

    const open = $("nav").classList.toggle("open");

    $("menu").setAttribute(
        "aria-expanded",
        String(open)
    );

};


$("logout").onclick = () => {

    signedOut = true;

    try {

        localStorage.setItem(
            "studylink-logout",
            "yes"
        );

    } catch (error) {}

    location.hash = "login";

    route();

};


$("loginForm").onsubmit = event => {

    event.preventDefault();

    const name = $("name").value.trim();

    if (!name) {
        return;
    }

    try {

        localStorage.setItem(
            "studylink-name",
            name
        );

        localStorage.removeItem(
            "studylink-logout"
        );

    } catch (error) {}

    $("username").textContent = name;

    signedOut = false;

    location.hash = "home";

    route();

};


const schedule = {

    "Дүйсенбі": [

        ["09:00", "HTML5 және CSS3", "301"],

        ["10:40", "JavaScript", "302"],

        ["12:00", "Деректер қоры", "304"]

    ],

    "Сейсенбі": [

        ["09:00", "Интерфейс дизайны", "305"],

        ["11:30", "Ағылшын тілі", "204"]

    ],

    "Сәрсенбі": [

        ["10:00", "PWA практикасы", "302"],

        ["11:40", "Фронтенд әзірлеу", "301"]

    ],

    "Бейсенбі": [

        ["09:00", "Деректер қоры", "301"],

        ["10:40", "Веб-бағдарламалау", "305"]

    ],

    "Жұма": [

        ["10:00", "Жоба жұмысы", "305"],

        ["11:30", "JavaScript практикасы", "302"]

    ],

    "Сенбі": [],

    "Жексенбі": []

};


for (const day of Object.keys(schedule)) {

    $("day").add(new Option(day, day));

}


$("day").selectedIndex =
    (new Date().getDay() + 6) % 7;


function lessons() {

    $("lessons").replaceChildren();

    const today = schedule[$("day").value];

    for (const [time, name, room] of today) {

        const row = document.createElement("div");

        row.className = "lesson";

        row.innerHTML = `
            <span>${time}</span>

            <div>
                <b>${name}</b>
                <p>${room} аудитория</p>
            </div>
        `;

        $("lessons").append(row);

    }

    if (!$("lessons").children.length) {

        $("lessons").textContent =
            "Бүгін сабақ жоқ. Демалыс күні!";

    }

}


$("day").onchange = lessons;

lessons();


const grades = [

    ["HTML5 және CSS3", 95],

    ["JavaScript", 92],

    ["Интерфейс дизайны", 88],

    ["Деректер қоры", 90]

];


$("gradeRows").innerHTML = grades.map(([name, score]) => `

    <tr>

        <td>${name}</td>

        <td>${score}</td>

        <td>
            ${score >= 90 ? "Өте жақсы" : "Жақсы"}
        </td>

    </tr>

`).join("");


const average = (

    grades.reduce(
        (sum, grade) => sum + grade[1],
        0
    ) / grades.length

).toFixed(1);


const maximum = Math.max(
    ...grades.map(grade => grade[1])
);


const statistics = [

    ["Орташа балл", average],

    ["Пәндер саны", grades.length],

    ["Жоғары балл", maximum]

];


$("gradeStats").innerHTML =
    statistics.map(([name, value]) => `

        <article class="card">

            <span class="code">${name}</span>

            <h2>${value}</h2>

        </article>

    `).join("");


let promptEvent;


window.addEventListener(
    "beforeinstallprompt",
    event => {

        event.preventDefault();

        promptEvent = event;

    }
);


$("install").onclick = async () => {

    if (promptEvent) {

        await promptEvent.prompt();

        promptEvent = null;

    } else {

        $("installInfo").textContent =
            "Chrome мәзірінен «Қолданбаны орнату» " +
            "немесе «Басты экранға қосу» тармағын таңдаңыз.";

    }

};


window.addEventListener("appinstalled", () => {

    $("installInfo").textContent =
        "Қосымша сәтті орнатылды!";

});


if ("serviceWorker" in navigator) {

    navigator.serviceWorker
        .register("./sw.js")
        .then(registration => {

            console.log(
                "Service Worker тіркелді:",
                registration.scope
            );

        })
        .catch(error => {

            console.error(
                "Service Worker қатесі:",
                error
            );

        });

}


render();

route();
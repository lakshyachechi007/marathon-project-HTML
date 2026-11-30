
/* =========================================
   CITYSTRIDE MARATHON PORTAL
   Complete JavaScript Functionality
========================================= */

// STORAGE KEY
const STORE_KEY = "citystride_registrations_v1";

// RACE CATEGORY DETAILS
const categories = {
    full: {
        label: "Full Marathon",
        distance: "42K",
        prefix: "FM"
    },

    half: {
        label: "Half Marathon",
        distance: "21K",
        prefix: "HM"
    },

    "10k": {
        label: "10K Run",
        distance: "10K",
        prefix: "10"
    },

    "5k": {
        label: "5K Fun Run",
        distance: "5K",
        prefix: "05"
    }
};

// SHORTCUT FOR GETTING HTML ELEMENTS
const $ = id => document.getElementById(id);


// GET SAVED REGISTRATIONS
function getRecords() {

    try {
        return JSON.parse(
            localStorage.getItem(STORE_KEY) || "[]"
        );

    } catch (error) {
        return [];
    }
}


// SAVE REGISTRATIONS
function saveRecords(records) {

    localStorage.setItem(
        STORE_KEY,
        JSON.stringify(records)
    );
}


// SHOW NOTIFICATION
function showToast(message) {

    const toast = $("toast");

    toast.textContent = message;

    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2600);
}


// PROTECT DISPLAYED TEXT
function safeText(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        c => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[c])
    );
}


// AUTOMATIC BIB NUMBER GENERATION
function nextBib(category, records) {

    const prefix = categories[category].prefix;

    const nums = records
        .filter(r => r.category === category)
        .map(r => Number(r.bibNumber.slice(2)))
        .filter(Number.isFinite);

    const next = Math.max(0, ...nums) + 1;

    return prefix + String(next).padStart(4, "0");
}


// UNIQUE REGISTRATION ID GENERATION
function makeId(records) {

    let id;

    do {

        id = "CS" +
            new Date().getFullYear() +
            Math.random()
                .toString(36)
                .slice(2, 7)
                .toUpperCase();

    } while (
        records.some(r => r.registrationId === id)
    );

    return id;
}


// FORMAT DATE AND TIME
function formatDate(iso) {

    return new Date(iso).toLocaleString(
        undefined,
        {
            dateStyle: "medium",
            timeStyle: "short"
        }
    );
}


// GENERATE RUNNER TICKET
function ticketHTML(r) {

    return `
        <div class="ticket-label">
            CITYSTRIDE · RUNNER BIB
        </div>

        <div class="ticket-number">
            ${safeText(r.bibNumber)}
        </div>

        <div style="font-weight:900;margin-top:5px">
            ${safeText(r.fullName)}
        </div>

        <div style="font-size:11px;color:#657487">
            ${safeText(categories[r.category].label)}
            · ${categories[r.category].distance}
        </div>

        <div class="ticket-row">

            <span>
                REGISTRATION ID<br>
                <strong>${safeText(r.registrationId)}</strong>
            </span>

            <span style="text-align:right">
                TIMING CHIP<br>
                <strong>To be issued</strong>
            </span>

        </div>

        <div class="ticket-row">

            <span>
                REGISTERED<br>
                <strong>${safeText(formatDate(r.createdAt))}</strong>
            </span>

            <span style="text-align:right">
                STATUS<br>
                <strong>Saved locally · Demo</strong>
            </span>

        </div>
    `;
}


// =========================================
// PARTICIPANT REGISTRATION SYSTEM
// =========================================

$("registrationForm").addEventListener(
    "submit",
    e => {

        e.preventDefault();

        const form = e.currentTarget;

        // CHECK REQUIRED FIELDS
        if (!form.reportValidity()) {
            return;
        }

        // CHECK DATE OF BIRTH
        const dob = $("dob").value;

        if (new Date(dob) >= new Date()) {

            showToast(
                "Date of birth must be in the past."
            );

            return;
        }

        // GET EXISTING REGISTRATIONS
        const records = getRecords();

        // GET MOBILE NUMBER
        const phone = $("phone")
            .value
            .trim()
            .replace(/\s/g, "");

        // CHECK DUPLICATE MOBILE NUMBER
        if (
            records.some(
                r => r.phone.replace(/\s/g, "") === phone
            )
        ) {

            showToast(
                "This mobile number already has a demo registration."
            );

            return;
        }

        // GET SELECTED RACE
        const category = $("category").value;

        // CREATE PARTICIPANT RECORD
        const r = {

            registrationId: makeId(records),

            bibNumber: nextBib(category, records),

            fullName: $("fullName").value.trim(),

            email: $("email").value.trim(),

            phone: phone,

            dob: dob,

            gender: $("gender").value,

            category: category,

            city: $("city").value.trim(),

            pin: $("pin").value.trim(),

            emergencyName:
                $("emergencyName").value.trim(),

            emergencyPhone:
                $("emergencyPhone").value.trim(),

            blood: $("blood").value,

            shirt: $("shirt").value,

            medical: $("medical").value.trim(),

            fitnessConfirmed: $("fitness").checked,

            waiverAccepted: $("waiver").checked,

            privacyAccepted: $("privacy").checked,

            createdAt: new Date().toISOString()

        };

        // ADD NEW PARTICIPANT
        records.push(r);

        // SAVE DATA IN BROWSER
        saveRecords(records);

        // SHOW REGISTRATION CONFIRMATION
        $("ticketContent").innerHTML = ticketHTML(r);

        $("successModal").classList.add("show");

        // RESET REGISTRATION FORM
        $("registrationForm").reset();

        // UPDATE ORGANISER DASHBOARD
        renderAdmin();

    }
);


// =========================================
// SELECT RACE CATEGORY FROM RACE CARDS
// =========================================

document.querySelectorAll("[data-category]")
    .forEach(a => {

        a.addEventListener("click", () => {

            $("category").value = a.dataset.category;

        });

    });


// =========================================
// CLOSE REGISTRATION POPUP
// =========================================

$("closeModal").addEventListener(
    "click",
    () => {
        $("successModal").classList.remove("show");
    }
);


// CLOSE POPUP BY CLICKING OUTSIDE
$("successModal").addEventListener(
    "click",
    e => {

        if (e.target === $("successModal")) {

            $("successModal").classList.remove("show");

        }

    }
);


// =========================================
// PRINT REGISTRATION CONFIRMATION
// =========================================

$("printBtn").addEventListener(
    "click",
    () => {
        window.print();
    }
);


// =========================================
// RUNNER REGISTRATION LOOKUP
// =========================================

$("lookupForm").addEventListener(
    "submit",
    e => {

        e.preventDefault();

        const q = $("lookupValue")
            .value
            .trim()
            .toLowerCase();

        // SEARCH BY REGISTRATION ID OR MOBILE
        const r = getRecords().find(
            x =>
                x.registrationId.toLowerCase() === q ||
                x.phone.toLowerCase()
                    .replace(/\s/g, "") ===
                q.replace(/\s/g, "")
        );

        const out = $("lookupResult");

        // IF REGISTRATION NOT FOUND
        if (!r) {

            out.innerHTML = `
                <div class="panel"
                     style="margin-top:14px;color:#a33;font-size:12px">

                    No matching registration found in this browser.

                    Check your ID/mobile number or use the same
                    device and browser where you registered.

                </div>
            `;

            return;
        }

        // DISPLAY PARTICIPANT INFORMATION
        out.innerHTML = `

            <div class="panel" style="margin-top:14px">

                <div class="panel-head">

                    <h3>Registration found</h3>

                    <span>LOCAL DEMO RECORD</span>

                </div>

                ${ticketHTML(r)}

                <p style="font-size:11px;color:#657487">
                    Registered email: ${safeText(r.email)}
                    · City: ${safeText(r.city)}
                </p>

            </div>

        `;

    }
);


// =========================================
// ORGANISER DASHBOARD
// =========================================

function renderAdmin() {

    // GET ALL RECORDS
    const records = getRecords().slice().reverse();

    // DISPLAY TOTAL REGISTRATIONS
    $("recordCount").textContent =
        records.length +
        " RECORD" +
        (records.length === 1 ? "" : "S");

    // DISPLAY PARTICIPANT TABLE
    $("adminRows").innerHTML = records.map(
        r => `

            <tr>

                <td>
                    ${safeText(r.registrationId)}
                </td>

                <td>
                    <strong>
                        ${safeText(r.bibNumber)}
                    </strong>
                </td>

                <td>
                    ${safeText(r.fullName)}
                </td>

                <td>
                    ${safeText(categories[r.category].label)}
                </td>

                <td>
                    ${safeText(r.phone)}
                </td>

                <td>
                    ${safeText(r.city)}
                </td>

                <td>
                    ${safeText(
                        new Date(r.createdAt).toLocaleDateString()
                    )}
                </td>

            </tr>

        `
    ).join("");

    // DISPLAY EMPTY MESSAGE WHEN NO RECORDS EXIST
    $("adminEmpty").style.display =
        records.length ? "none" : "block";

}


// REFRESH DASHBOARD
$("refreshBtn").addEventListener(
    "click",
    () => {

        renderAdmin();

        showToast("Registration list refreshed.");

    }
);


// =========================================
// EXPORT PARTICIPANTS TO CSV
// =========================================

$("exportBtn").addEventListener(
    "click",
    () => {

        const records = getRecords();

        if (!records.length) {

            showToast(
                "There are no records to export."
            );

            return;
        }

        // CSV COLUMN NAMES
        const cols = [

            "registrationId",
            "bibNumber",
            "fullName",
            "email",
            "phone",
            "dob",
            "gender",
            "category",
            "city",
            "pin",
            "emergencyName",
            "emergencyPhone",
            "blood",
            "shirt",
            "medical",
            "createdAt"

        ];

        // CONVERT RECORDS TO CSV
        const csv = [

            cols.join(","),

            ...records.map(
                r =>
                    cols.map(
                        k =>
                            '"' +
                            String(r[k] ?? "")
                                .replace(/"/g, '""') +
                            '"'
                    ).join(",")
            )

        ].join("\r\n");

        // CREATE DOWNLOADABLE CSV FILE
        const blob = new Blob(
            ["\uFEFF" + csv],
            {
                type: "text/csv;charset=utf-8"
            }
        );

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;

        a.download = "citystride-registrations.csv";

        a.click();

        URL.revokeObjectURL(url);

    }
);


// =========================================
// CLEAR DEMO REGISTRATION DATA
// =========================================

$("clearBtn").addEventListener(
    "click",
    () => {

        if (
            confirm(
                "Delete all CityStride demo registrations saved in this browser? This cannot be undone."
            )
        ) {

            localStorage.removeItem(STORE_KEY);

            renderAdmin();

            $("lookupResult").innerHTML = "";

            showToast("Demo records cleared.");

        }

    }
);


// =========================================
// OPEN ORGANISER DASHBOARD
// =========================================

$("adminLink").addEventListener(
    "click",
    e => {

        e.preventDefault();

        $("admin").classList.toggle("show");

        if ($("admin").classList.contains("show")) {

            renderAdmin();

            $("admin").scrollIntoView({
                behavior: "smooth"
            });

        }

    }
);


// =========================================
// MOBILE NAVIGATION MENU
// =========================================

$("menuBtn").addEventListener(
    "click",
    () => {

        $("navlinks").classList.toggle("open");

    }
);


// CLOSE MOBILE MENU AFTER SELECTING LINK
$("navlinks").querySelectorAll("a").forEach(
    a => {

        a.addEventListener(
            "click",
            () => {

                $("navlinks").classList.remove("open");

            }
        );

    }
);


// =========================================
// INITIALISE APPLICATION
// =========================================

renderAdmin();

console.log(
    "CityStride Marathon Registration System Loaded Successfully!"
);

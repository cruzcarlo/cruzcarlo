
import {
    initializeApp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import {
    getDatabase,
    ref,
    onValue,
    query,
    orderByChild,
    startAt
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-database.js";



// ==========================================
// STEP 1: FIREBASE CONFIGURATION
// ==========================================

const firebaseConfig = {
    apiKey: "AIzaSyCWgy-1ykUymRBHDX4cF9zbgG1U2g2P56w",
    authDomain: "smartplant-iot-619ed.firebaseapp.com",
    databaseURL: "https://smartplant-iot-619ed-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "smartplant-iot-619ed",
    storageBucket: "smartplant-iot-619ed.firebasestorage.app",
    messagingSenderId: "810250541731",
    appId: "1:810250541731:web:07b0fe4e7c6b8eb8e07d16",
    measurementId: "G-YRLY253QT1"
};


// ==========================================
// STEP 2: INITIALIZE FIREBASE
// ==========================================

const app = initializeApp(firebaseConfig);

const database = getDatabase(app);


// ==========================================
// STEP 3: GET HTML ELEMENTS
// ==========================================

const connectionStatus = document.getElementById("connection-status");

const moistureValue = document.getElementById("moisture-value");
const moistureBar = document.getElementById("moisture-bar");

const pumpValue = document.getElementById("pump-value");
const pumpDescription = document.getElementById("pump-description");

const systemValue = document.getElementById("system-value");
const systemDescription = document.getElementById("system-description");

const updatedAt = document.getElementById("updated-at");

const demoNotice = document.getElementById("demo-notice");


// ==========================================
// STEP 4: HELPER FUNCTIONS
// ==========================================

// Supports true/false and 1/0 values from ESP32.

function readBoolean(value) {

    if (value === true || value === 1 || value === "1" || value === "true") {
        return true;
    }

    if (value === false || value === 0 || value === "0" || value === "false") {
        return false;
    }

    return null;
}


// Updates connection status.

function updateConnection(message, status) {

    connectionStatus.textContent = message;

    connectionStatus.className = "status-badge " + status;
}


// Resets dashboard values when no data is available.

function resetDashboard() {

    moistureValue.textContent = "--%";
    moistureBar.style.width = "0%";

    pumpValue.textContent = "--";
    pumpDescription.textContent = "Waiting for data";

    systemValue.textContent = "--";
    systemDescription.textContent = "Waiting for data";

    updatedAt.textContent = "No data yet";

    demoNotice.hidden = true;
}


// ==========================================
// STEP 5: CONNECT TO SMARTPLANT DATABASE
// ==========================================

const currentRef = ref(database, "smartplant/current");


onValue(

    currentRef,

    (snapshot) => {

        console.log("Firebase connection successful.");

        // Check whether database information exists.

        if (!snapshot.exists()) {

            updateConnection("Connected", "online");

            resetDashboard();

            console.log("No SmartPlant data available.");

            return;
        }


        // Retrieve Firebase data.

        const data = snapshot.val();

        console.log("SmartPlant data received:", data);


        // ==================================
        // STEP 6: DISPLAY SOIL MOISTURE
        // ==================================

        const moisture = Number(data.moisture);

        if (
            data.moisture !== null &&
            data.moisture !== undefined &&
            data.moisture !== "" &&
            Number.isFinite(moisture) &&
            moisture >= 0 &&
            moisture <= 100
        ) {

            const percentage = Math.round(moisture);

            moistureValue.textContent = percentage + "%";

            moistureBar.style.width = percentage + "%";

        } else {

            moistureValue.textContent = "--%";

            moistureBar.style.width = "0%";
        }


        // ==================================
        // STEP 7: DISPLAY WATER PUMP STATUS
        // ==================================

        const pumpState = readBoolean(data.pump);

        if (pumpState === true) {

            pumpValue.textContent = "ON";

            pumpDescription.textContent = "Water pump is running";

        } else if (pumpState === false) {

            pumpValue.textContent = "OFF";

            pumpDescription.textContent = "Water pump is inactive";

        } else {

            pumpValue.textContent = "--";

            pumpDescription.textContent = "Unknown pump status";
        }


        // ==================================
        // STEP 8: DISPLAY SYSTEM STATUS
        // ==================================

        const errorState = readBoolean(data.error);

        if (errorState === true) {

            systemValue.textContent = "Error";

            systemDescription.textContent = "Check the sensor";

        } else if (errorState === false) {

            systemValue.textContent = "Normal";

            systemDescription.textContent = "No reported errors";

        } else {

            systemValue.textContent = "--";

            systemDescription.textContent = "Unknown system status";
        }


        // ==================================
        // STEP 9: DISPLAY LAST UPDATED TIME
        // ==================================

        const timestamp = Number(data.timestamp);

        if (
            data.timestamp !== null &&
            data.timestamp !== undefined &&
            Number.isFinite(timestamp) &&
            timestamp > 0
        ) {

            // Accept milliseconds or Unix seconds.

            const timestampMs = timestamp < 1000000000000
                ? timestamp * 1000
                : timestamp;

            const date = new Date(timestampMs);

            updatedAt.textContent = Number.isNaN(date.getTime())
                ? "Unavailable"
                : date.toLocaleString();

        } else {

            updatedAt.textContent = "Unavailable";
        }


        // ==================================
        // STEP 10: CHECK DEMONSTRATION DATA
        // ==================================

        demoNotice.hidden = data.isDemo !== true;


        // ==================================
        // STEP 11: UPDATE CONNECTION STATUS
        // ==================================

        updateConnection("Connected", "online");


        console.log("SmartPlant dashboard updated successfully.");

    },


    // ======================================
    // STEP 12: HANDLE FIREBASE ERRORS
    // ======================================

    (error) => {

        updateConnection("Connection Failed", "offline");

        console.error("Firebase Database Error:", error);

    }

);


// ==========================================
// STEP 13: SOIL MOISTURE HISTORY CHART
// ==========================================

// Get the chart elements.

const historyCanvas = document.getElementById(
    "moisture-history-chart"
);

const historyMessage = document.getElementById(
    "history-message"
);


// Check whether Chart.js loaded.

if (typeof Chart === "undefined") {

    historyMessage.textContent =
        "Chart.js could not load. Check your internet connection.";

} else {

    // Create the moisture history chart.

    const moistureChart = new Chart(historyCanvas, {

        type: "line",

        data: {

            labels: [],

            datasets: [{

                label: "Soil Moisture (%)",

                data: [],

                borderColor: "#4c9860",

                backgroundColor: "rgba(76, 152, 96, 0.12)",

                borderWidth: 3,

                fill: true,

                tension: 0.3,

                pointRadius: 3

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false,

            plugins: {

                legend: {
                    display: true
                }

            },

            scales: {

                y: {

                    min: 0,

                    max: 100,

                    title: {
                        display: true,
                        text: "Soil Moisture (%)"
                    }

                },

                x: {

                    title: {
                        display: true,
                        text: "Reading Date"
                    }

                }

            }

        }

    });


    // Calculate the previous 30 days.

    const THIRTY_DAYS_MS =
        30 * 24 * 60 * 60 * 1000;

    const cutoffTime =
        Date.now() - THIRTY_DAYS_MS;


    // Reference the Firebase history location.

    const historyRef = ref(
        database,
        "smartplant/history"
    );


    // Query records using their timestamps.

    const recentHistoryQuery = query(

        historyRef,

        orderByChild("timestamp"),

        startAt(cutoffTime)

    );


    // Listen for historical database updates.

    onValue(

        recentHistoryQuery,

        (snapshot) => {

            const readings = [];

            snapshot.forEach((childSnapshot) => {

                const record = childSnapshot.val();

                const timestamp = Number(record.timestamp);

                const moisture = Number(record.moisture);

                // Validate the historical data.

                if (

                    Number.isFinite(timestamp) &&

                    timestamp >= cutoffTime &&

                    timestamp <= Date.now() &&

                    Number.isFinite(moisture) &&

                    moisture >= 0 &&

                    moisture <= 100

                ) {

                    readings.push({

                        timestamp: timestamp,

                        moisture: moisture

                    });

                }

            });


            // Sort readings by timestamp.

            readings.sort((a, b) => {

                return a.timestamp - b.timestamp;

            });


            // Create chart date labels.

            moistureChart.data.labels = readings.map(
                (record) => {

                    return new Date(
                        record.timestamp
                    ).toLocaleString();

                }
            );


            // Add moisture values to the chart.

            moistureChart.data.datasets[0].data =
                readings.map(
                    (record) => record.moisture
                );


            // Refresh the chart.

            moistureChart.update();


            // Display the number of readings.

            if (readings.length === 0) {

                historyMessage.textContent =
                    "No historical readings found in the last 30 days.";

            } else {

                historyMessage.textContent =
                    readings.length +
                    " historical reading(s) found.";

            }


            console.log(
                "Historical readings:",
                readings
            );

        },


        (error) => {

            historyMessage.textContent =
                "Unable to load historical readings.";

            console.error(
                "History database error:",
                error
            );

        }

    );

}


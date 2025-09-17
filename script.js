// Global variables
let globalFaculties = [];
let globalSemesterDetails = {};
let globalAssignments = {};
let subjectFrequencies = {};
let teacherAssignmentsAcrossSemesters = {};
let semesterSubjects = {};

document.addEventListener("DOMContentLoaded", function () {
    // ✅ Ensure Firebase functions are available before using them
    if (!window.auth || !window.database) {
        console.error("❌ Firebase not initialized! Waiting...");

        // Retry Firebase initialization after 1 second
        setTimeout(() => {
            if (!window.auth || !window.database) {
                console.error("❌ Firebase still not initialized. Check index.html.");
            } else {
                console.log("✅ Firebase functions are now available.");
                initializeFirebaseFunctions();
            }
        }, 1000);
    } else {
        console.log("✅ Firebase is loaded successfully.");
        initializeFirebaseFunctions();
    }
});

function initializeFirebaseFunctions() {
    // ✅ Ensure auth is available before using it
    if (!window.auth) {
        console.error("❌ auth is still not defined.");
        return;
    }

    const auth = window.auth;
    const database = window.database;
    console.log("✅ Firebase auth is successfully initialized inside script.js");
}

const semesterInput = document.getElementById("semester-count"); // Adjust based on your input field
let semesterIndex = semesterInput ? parseInt(semesterInput.value) : 1; // Default to 1

if (isNaN(semesterIndex)) {
    console.error("❌ Invalid semesterIndex:", semesterIndex);
    semesterIndex = 1; // Fallback to 1
}

if (!window.auth || !window.database || !window.ref || !window.get) {
    console.error("❌ Firebase functions (auth, ref, get) are not available. Check initialization.");
} else {
    console.log("✅ Firebase functions are available.");
}

if (!window.auth || !database) {
    console.error("❌ Firebase not initialized! Check if it's loaded in register.html.");
} else {
    console.log("✅ Firebase is loaded successfully.");
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('initialize-btn').addEventListener('click', () => {
        const semesterCount = document.getElementById('semester-count').value;
        if (!semesterCount || semesterCount < 1) {
            alert('Please enter a valid number of semesters');
            return;
        }
        document.getElementById('home-page').style.display = 'none';
        document.getElementById('subject-init').style.display = 'block';
        generateSubjectInputs();
    });

    // Add Enter key event to semester count input
    document.getElementById('semester-count').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('initialize-btn').click();
        }
    });

    document.getElementById('add-faculty').addEventListener('click', addFacultyInput);
    document.getElementById('proceed-semester-details').addEventListener('click', showSemesterDetailsForm);
    document.getElementById('proceed-semester-config').addEventListener('click', proceedToSemesterConfig);
    document.getElementById('generate-timetables').addEventListener('click', generateAllTimetables);
});

// Modified generateSubjectInputs function to use semester count
function generateSubjectInputs() {
    const semesterCount = document.getElementById('semester-count').value;
    const container = document.getElementById('subject-inputs');
    container.innerHTML = ''; // Clear existing inputs

    // Validate semester count
    if (semesterCount < 1) {
        alert('Please enter a valid number of semesters');
        return;
    }

    // Generate inputs for each semester
    for (let i = 1; i <= semesterCount; i++) {
        container.innerHTML += `
            <div class="semester-subject">
                <h3>Semester ${i}</h3>
                <input type="text" 
                       id="subjects-sem-${i}" 
                       class="subject-input"
                       placeholder="Enter subjects (comma-separated)">
            </div>
        `;
    }

    // Add Enter key event listener to all subject inputs
    setTimeout(() => {
        const subjectInputs = document.querySelectorAll('.subject-input');
        subjectInputs.forEach((input, index) => {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    if (index === subjectInputs.length - 1) {
                        // If it's the last input, proceed to next step
                        document.getElementById('proceed-semester-config').click();
                    } else {
                        // Otherwise, focus on the next input
                        subjectInputs[index + 1].focus();
                    }
                }
            });
        });
    }, 100); // Small timeout to ensure elements are created
}

function proceedToSemesterConfig() {
    const semesterCount = parseInt(document.getElementById('semester-count').value);
    if (!semesterCount || semesterCount < 1) {
        alert("Please enter a valid number of semesters.");
        return;
    }

    semesterSubjects = {}; // Reset semesterSubjects object

    for (let i = 1; i <= semesterCount; i++) {
        const subjectInput = document.getElementById(`subjects-sem-${i}`);
        if (!subjectInput) {
            alert(`Error: Subject input for Semester ${i} not found.`);
            return;
        }

        const subjects = subjectInput.value.split(',').map(s => s.trim()).filter(s => s);
        if (subjects.length === 0) {
            alert(`Please enter subjects for Semester ${i}.`);
            return;
        }

        semesterSubjects[i] = subjects;
        saveSubjectsToDatabase(i, subjects);
    }

    // Ensure visibility changes are applied
    document.getElementById('subject-init').style.display = 'none';
    document.getElementById('semester-config').style.display = 'block';

    // Debugging - Check if page transition works
    console.log("Transitioned to Semester Configuration");

    // Set focus on the first faculty input
    setTimeout(() => {
        const facultyInputs = document.querySelectorAll('#faculty-inputs input');
        if (facultyInputs.length > 0) {
            facultyInputs[0].focus();
            setupFacultyInputEnterNavigation();
        }
    }, 100);
}

function setupFacultyInputEnterNavigation() {
    const facultyInputs = document.querySelectorAll('#faculty-inputs input');
    facultyInputs.forEach((input, index) => {
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                if (index === facultyInputs.length - 1) {
                    // If it's the last input, check if it's empty
                    if (input.value.trim() === '') {
                        // If it's empty, just proceed to next step
                        document.getElementById('proceed-semester-details').click();
                    } else {
                        // If it has content, add another faculty input and focus on it
                        document.getElementById('add-faculty').click();
                        setTimeout(() => {
                            const newInputs = document.querySelectorAll('#faculty-inputs input');
                            newInputs[newInputs.length - 1].focus();
                            setupFacultyInputEnterNavigation(); // Update event listeners
                        }, 100);
                    }
                } else {
                    // Otherwise, focus on the next input
                    facultyInputs[index + 1].focus();
                }
            }
        });
    });
}

function addFacultyInput() {
    const facultyInputs = document.getElementById('faculty-inputs');
    const newInput = document.createElement('input');
    newInput.type = 'text';
    newInput.placeholder = `Faculty ${facultyInputs.children.length + 1}`;
    newInput.required = true;
    facultyInputs.appendChild(newInput);
}

function showSemesterDetailsForm() {
    const semesterCount = parseInt(document.getElementById('semester-count').value);

    globalFaculties = Array.from(document.getElementById('faculty-inputs').children)
        .map(input => input.value.trim())
        .filter(name => name !== '');

    if (globalFaculties.length === 0) {
        alert('Please enter at least one faculty name');
        return;
    }

    saveFacultyNames(globalFaculties);

    // Clear previous tabs and contents
    const tabsHeader = document.querySelector('.semester-tabs-header');
    const tabsContent = document.querySelector('.semester-tabs-content');
    tabsHeader.innerHTML = '';
    tabsContent.innerHTML = '';

    // Create tabs for each semester
    for (let i = 1; i <= semesterCount; i++) {
        // Create tab button
        const tabButton = document.createElement('button');
        tabButton.className = 'semester-tab-button';
        tabButton.textContent = `Semester ${i}`;
        tabButton.dataset.semester = i;
        tabButton.addEventListener('click', () => openSemesterTab(i));

        // Set first tab as active by default
        if (i === 1) {
            tabButton.classList.add('active');
        }

        tabsHeader.appendChild(tabButton);

        // Create tab content
        const tabContent = document.createElement('div');
        tabContent.className = 'semester-tab-panel';
        tabContent.id = `semester-tab-${i}`;
        tabContent.style.display = i === 1 ? 'block' : 'none';

        tabContent.innerHTML = `
            <div class="semester-form">
                <h3>Semester ${i} Details</h3>
                <label for="semester-name-${i}">Semester Name:</label>
                <input type="text" id="semester-name-${i}" required>

                <label for="classes-${i}">Classes in Semester ${i} (comma-separated):</label>
                <input type="text" id="classes-${i}" placeholder="Class A, Class B" required>

                <div id="class-subjects-${i}"></div>
            </div>
        `;

        tabsContent.appendChild(tabContent);
    }

    document.getElementById('semester-config').style.display = 'none';
    document.getElementById('semester-details').style.display = 'block';

    // Add event listeners for classes inputs - modified to prevent duplicates
    for (let i = 1; i <= semesterCount; i++) {
        const classesInput = document.getElementById(`classes-${i}`);
        if (classesInput) {
            // Remove any existing event listeners first to prevent duplicates
            const newClassesInput = classesInput.cloneNode(true);
            classesInput.parentNode.replaceChild(newClassesInput, classesInput);

            // Add flag to prevent multiple processing
            let isProcessing = false;

            // Add change event listener
            newClassesInput.addEventListener('change', () => {
                if (!isProcessing) {
                    isProcessing = true;
                    createSubjectInputs(i);
                    isProcessing = false;
                }
            });

            // Add Enter key navigation from semester name
            const semesterNameInput = document.getElementById(`semester-name-${i}`);
            semesterNameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    newClassesInput.focus();
                }
            });

            // Add Enter key navigation from classes input
            newClassesInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    if (!isProcessing) {
                        isProcessing = true;
                        createSubjectInputs(i);
                        if (i === semesterCount) {
                            document.getElementById('generate-timetables').focus();
                        } else {
                            // Switch to next tab
                            openSemesterTab(i + 1);
                            document.getElementById(`semester-name-${i + 1}`).focus();
                        }
                        isProcessing = false;
                    }
                }
            });
        }
    }

    // Add Enter key navigation for time inputs
    const startTimeInput = document.getElementById('start-time');
    const endTimeInput = document.getElementById('end-time');

    startTimeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            endTimeInput.focus();
        }
    });

    endTimeInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            document.getElementById('semester-name-1').focus();
        }
    });

    // Focus on start time input
    startTimeInput.focus();
}

function openSemesterTab(semesterIndex) {
    // Hide all tab panels
    const tabPanels = document.querySelectorAll('.semester-tab-panel');
    tabPanels.forEach(panel => {
        panel.style.display = 'none';
    });

    // Remove active class from all buttons
    const tabButtons = document.querySelectorAll('.semester-tab-button');
    tabButtons.forEach(button => {
        button.classList.remove('active');
    });

    // Show the selected tab panel
    const selectedPanel = document.getElementById(`semester-tab-${semesterIndex}`);
    if (selectedPanel) {
        selectedPanel.style.display = 'block';
    }

    // Add active class to the clicked button
    const selectedButton = document.querySelector(`.semester-tab-button[data-semester="${semesterIndex}"]`);
    if (selectedButton) {
        selectedButton.classList.add('active');
    }
}

function createSubjectInputs(semesterIndex) {
    const classesInputElement = document.getElementById(`classes-${semesterIndex}`);
    if (!classesInputElement) {
        console.error(`❌ Element 'classes-${semesterIndex}' not found.`);
        return;
    }

    // More thorough check for existing inputs
    const subjectsContainer = document.getElementById(`class-subjects-${semesterIndex}`);
    if (!subjectsContainer) {
        console.error(`❌ Element 'class-subjects-${semesterIndex}' not found.`);
        return;
    }

    // If container already has child elements and they match the expected structure, return
    if (subjectsContainer.children.length > 0 && 
        subjectsContainer.querySelector('.class-subjects')) {
        return;
    }

    const classesInput = classesInputElement.value;
    const classes = classesInput.split(',').map(c => c.trim()).filter(c => c !== '');
    
    if (classes.length === 0) {
        return;
    }

    // Clear container (just in case)
    subjectsContainer.innerHTML = '';

    // Retrieve subjects from the database
    getSubjectsFromDatabase(semesterIndex).then(subjects => {
        if (!subjects || subjects.length === 0) {
            console.warn(`No subjects found for semester ${semesterIndex}`);
            return;
        }

        classes.forEach((className, classIndex) => {
            const subjectsField = subjects.join(', ');

            const classSubjectForm = `
                <div class="class-subjects">
                    <h4>${className} Subjects</h4>
                    <input type="text" id="subjects-${semesterIndex}-${classIndex}" value="${subjectsField}" readonly>
                    
                    <label for="subject-frequencies-${semesterIndex}-${classIndex}">Subject Frequencies (comma-separated)</label>
                    <input type="text" id="subject-frequencies-${semesterIndex}-${classIndex}" placeholder="5, 4, 3" required>
                    
                    <div class="faculty-assignment" id="faculty-assignment-${semesterIndex}-${classIndex}">
                    ${generateFacultyDropdowns(subjects, semesterIndex, classIndex)}
                    </div>

                    <label for="low-freq-threshold-${semesterIndex}-${classIndex}">Low Frequency Threshold (≤ this value is considered low frequency)</label>
                    <input type="number" id="low-freq-threshold-${semesterIndex}-${classIndex}" min="1" max="5" value="3" required>

                    <div class="labs">
                        <h3>Lab 1</h3>
                        <label for="lab1-name-${semesterIndex}-${classIndex}">Lab Name</label>
                        <input type="text" id="lab1-name-${semesterIndex}-${classIndex}" placeholder="Physics Lab" required>

                        <label>Lab Day</label>
                        <div class="radio-group" id="lab1-day-${semesterIndex}-${classIndex}">
                            ${generateDayRadioButtons(`lab1-day-${semesterIndex}-${classIndex}`)}
                        </div>

                        <label for="lab1-time-${semesterIndex}-${classIndex}">Lab Time</label>
                        <select id="lab1-time-${semesterIndex}-${classIndex}" required>
                            <option value="before">Before Lunch</option>
                            <option value="after">After Lunch</option>
                        </select>
                    </div>

                    <div class="labs">
                        <h3>Lab 2</h3>
                        <label for="lab2-name-${semesterIndex}-${classIndex}">Lab Name</label>
                        <input type="text" id="lab2-name-${semesterIndex}-${classIndex}" placeholder="Chemistry Lab" required>

                        <label>Lab Day</label>
                        <div class="radio-group" id="lab2-day-${semesterIndex}-${classIndex}">
                            ${generateDayRadioButtons(`lab2-day-${semesterIndex}-${classIndex}`)}
                        </div>

                        <label for="lab2-time-${semesterIndex}-${classIndex}">Lab Time</label>
                        <select id="lab2-time-${semesterIndex}-${classIndex}" required>
                            <option value="before">Before Lunch</option>
                            <option value="after">After Lunch</option>
                        </select>
                    </div>

                    <button type="button" onclick="generateClassTimetable(${semesterIndex}, ${classIndex})">Generate Class Timetable</button>
                    <div id="timetable-display-${semesterIndex}-${classIndex}"></div>
                </div>
            `;
            subjectsContainer.innerHTML += classSubjectForm;
        });

        // Add Enter key navigation for the form fields
        setTimeout(() => {
            classes.forEach((className, classIndex) => {
                const frequenciesInput = document.getElementById(`subject-frequencies-${semesterIndex}-${classIndex}`);
                const lowFreqThresholdInput = document.getElementById(`low-freq-threshold-${semesterIndex}-${classIndex}`);
                const lab1NameInput = document.getElementById(`lab1-name-${semesterIndex}-${classIndex}`);
                const lab1TimeSelect = document.getElementById(`lab1-time-${semesterIndex}-${classIndex}`);
                const lab2NameInput = document.getElementById(`lab2-name-${semesterIndex}-${classIndex}`);
                const lab2TimeSelect = document.getElementById(`lab2-time-${semesterIndex}-${classIndex}`);

                // Setup navigation between the inputs
                if (frequenciesInput) {
                    frequenciesInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            lowFreqThresholdInput.focus();
                        }
                    });
                }

                if (lowFreqThresholdInput) {
                    lowFreqThresholdInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            lab1NameInput.focus();
                        }
                    });
                }

                if (lab1NameInput) {
                    lab1NameInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            const firstRadio = document.querySelector(`#lab1-day-${semesterIndex}-${classIndex} input[type="radio"]`);
                            if (firstRadio) {
                                firstRadio.focus();
                            } else {
                                lab1TimeSelect.focus();
                            }
                        }
                    });
                }

                if (lab1TimeSelect) {
                    lab1TimeSelect.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            lab2NameInput.focus();
                        }
                    });
                }

                if (lab2NameInput) {
                    lab2NameInput.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            const firstRadio = document.querySelector(`#lab2-day-${semesterIndex}-${classIndex} input[type="radio"]`);
                            if (firstRadio) {
                                firstRadio.focus();
                            } else {
                                lab2TimeSelect.focus();
                            }
                        }
                    });
                }

                if (lab2TimeSelect) {
                    lab2TimeSelect.addEventListener('keypress', (e) => {
                        if (e.key === 'Enter') {
                            generateClassTimetable(semesterIndex, classIndex);
                        }
                    });
                }

                // Focus on the first input
                if (frequenciesInput) {
                    frequenciesInput.focus();
                }
            });
        }, 100);
    }).catch(error => {
        console.error("Error retrieving subjects:", error);
    });
}

function generateFacultyDropdowns(subjects, semesterIndex, classIndex) {
    return subjects.map((subject, subjectIndex) => `
        <div class="faculty-select">
            <label for="faculty-${semesterIndex}-${classIndex}-${subjectIndex}">Faculty for ${subject}</label>
            <select id="faculty-${semesterIndex}-${classIndex}-${subjectIndex}">
                ${globalFaculties.map(f => `<option value="${f}">${f}</option>`).join('')}
            </select>
        </div>
    `).join('');
}

function generateDayRadioButtons(groupName) {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    return days.map(day => `
        <label>
            <input type="radio" name="${groupName}" value="${day}"> ${day}
        </label>
    `).join('');
}

function getSelectedDay(groupName) {
    const radioButtons = document.getElementsByName(groupName);
    for (const radio of radioButtons) {
        if (radio.checked) {
            return radio.value;
        }
    }
    return null;
}

function formatTime(date) {
    return date.toTimeString().slice(0, 5);
}

function generateClassTimetable(semesterIndex, classIndex) {
    const startTime = document.getElementById("start-time").value;
    const endTime = document.getElementById("end-time").value;

    if (!startTime || !endTime) {
        alert("Please enter start and end times");
        return;
    }

    // Create slots array
    const slots = Array.from({ length: 7 }, (_, i) => `Period ${i + 1}`);

    // Lab configurations
    const lab1Name = document.getElementById(`lab1-name-${semesterIndex}-${classIndex}`).value;
    const lab1Day = getSelectedDay(`lab1-day-${semesterIndex}-${classIndex}`);
    const lab1Time = document.getElementById(`lab1-time-${semesterIndex}-${classIndex}`).value;
    
    const lab2Name = document.getElementById(`lab2-name-${semesterIndex}-${classIndex}`).value;
    const lab2Day = getSelectedDay(`lab2-day-${semesterIndex}-${classIndex}`);
    const lab2Time = document.getElementById(`lab2-time-${semesterIndex}-${classIndex}`).value;

    // Validate lab inputs
    if (!lab1Name || !lab1Day || !lab2Name || !lab2Day) {
        alert("Please fill in all lab details");
        return;
    }

    // Get subject frequencies
    const freqInput = document.getElementById(`subject-frequencies-${semesterIndex}-${classIndex}`).value;
    const frequencies = freqInput.split(',').map(f => parseInt(f.trim()));
    
    // Get faculty assignments
    const subjects = semesterSubjects[semesterIndex];
    const facultyAssignments = subjects.map((subject, i) => {
        const select = document.getElementById(`faculty-${semesterIndex}-${classIndex}-${i}`);
        return select ? select.value : "Not Assigned";
    });

    // Generate timetable logic would go here
    // This is a simplified placeholder
    const timetable = generateTimetableAlgorithm(
        subjects, 
        frequencies, 
        facultyAssignments, 
        lab1Name, lab1Day, lab1Time,
        lab2Name, lab2Day, lab2Time
    );

    // Display the timetable
    displayTimetable(timetable, semesterIndex, classIndex);
}

// Placeholder for the actual algorithm
function generateTimetableAlgorithm(subjects, frequencies, faculty, lab1Name, lab1Day, lab1Time, lab2Name, lab2Day, lab2Time) {
    // This would contain the actual timetable generation logic
    // For now, return a mock timetable
    return {
        Monday: ["Math", "Physics", "Chemistry", "Lab", "Lab", "Lab", "English"],
        Tuesday: ["Physics", "Math", "Biology", "History", "Geography", "Free", "Free"],
        Wednesday: ["Chemistry", "Biology", "Physics", "Math", "English", "History", "Geography"],
        Thursday: ["Biology", "Chemistry", "Math", "Physics", "Geography", "English", "History"],
        Friday: ["English", "History", "Geography", "Biology", "Chemistry", "Physics", "Math"]
    };
}

function displayTimetable(timetable, semesterIndex, classIndex) {
    const displayDiv = document.getElementById(`timetable-display-${semesterIndex}-${classIndex}`);
    
    let html = `<h4>Generated Timetable</h4>
                <table class="timetable-preview">
                    <tr>
                        <th>Day</th>`;
    
    // Create header row with periods
    for (let i = 1; i <= 7; i++) {
        html += `<th>Period ${i}</th>`;
    }
    html += `</tr>`;
    
    // Create rows for each day
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
    days.forEach(day => {
        html += `<tr><td>${day}</td>`;
        timetable[day].forEach(period => {
            html += `<td>${period}</td>`;
        });
        html += `</tr>`;
    });
    
    html += `</table>`;
    displayDiv.innerHTML = html;
}
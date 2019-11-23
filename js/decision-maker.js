// dm.js
// Descion-maker tool
//
// Author: Wes Modes <wmodes@gmail.com>
// Date: 19 Nov 2019
// License: MIT

// $(function() {

//
// CONSTANTS
//

const DEFAULT = {};
    DEFAULT.choices = 3;
    DEFAULT.factors = 3;
const CHOICE_TEMPLATE = "templates/choice.html";
const FACTOR_TEMPLATE = "templates/factor.html";
const RATEFACTOR_TEMPLATE = "templates/ratefactor.html";

// Setup
    // Setup menu



// The choices
    // Get choices from user (decision)
    // Set up choices (choice)
// The factors
    // Get factors from user (decision)
    // Set up factors (factor)
    // Show factors (decision)
    // Confirm that factors are independent (decision)
    // Allow user to modify factors (decision)
// Rate the factors
    // Rate importance of factors from user (decision)
    // Update importances of factors (factor)
// Rate the choices
    // Rate each choice with regard to considerations from user
// The results
    // Calculate weighted totals
    // Calculate weighted ddecisions as percentage
    // Rank choices
    // Report decision
// Fudge the numbers
    // Allow user to modify all values
    // Recalculate
    // Report results

//=========================================================
//
// SCREENS
//
//=========================================================

// Class: Screens
//  Handles all the screen and input related functions
//  (which, honestly, is a lot of the program)
//
class Screens {
    constructor(decision) {
        this.screenList = ["decision", "choices", "choices-edit", 
            "factors", "factors-edit", "rate", "results", "fudge"];
        this.activeScreen = "decision";
        this.unlockedScreen = "";
        this.decision = decision;   // store decision object
        this.templates = {};
        this.setupTemplates();
        this.setupButtonEvents();
        this.gotoScreen("decision");
    }

    // SETUP
    // ----------------------------------------------------

    // setup all the external template files 
    //
    setupTemplates() {
        this.getTemplate(CHOICE_TEMPLATE, "choices");
        this.getTemplate(FACTOR_TEMPLATE, "factors");
        this.getTemplate(RATEFACTOR_TEMPLATE, "ratefactors");
    }

    // get external template file
    getTemplate(templateFile, screen) {
        $.get(templateFile, function(result) {
            console.log("Fetching template for " + screen + ": " + templateFile);
            this.templates[screen] = result;
        }.bind(this));
    }

    // set up screen buttons (and links)
    // note that this will also handle data on current screen
    //
    setupButtonEvents() {
        // we have to use an anon function to call gotoScreen with arguments
        //      and we have to bind this since there will be a local var 
        //      after the event
        $('.goto-decision').click(function() {
            this.gotoScreen('decision');
        }.bind(this));
        $('.goto-choices').click(function() {
            this.gotoScreen('choices');
        }.bind(this));
        $('.goto-factors').click(function() {
            this.gotoScreen('factors');
        }.bind(this));
        $('.goto-ratefactors').click(function() {
            this.gotoScreen('ratefactors');
        }.bind(this));
        $('.goto-ratechoices').click(function() {
            this.gotoScreen('ratechoices');
        }.bind(this));
        $('.goto-results').click(function() {
            this.gotoScreen('results');
        }.bind(this));

        $('.btn.add-choices').click(function() {
            this.addInputField('choices');
        }.bind(this));
        $('.btn.add-factors').click(function() {
            this.addInputField('factors');
        }.bind(this));
        // two other ways to do this
        // $('.btn.goto-choices').click(this.gotoScreen.bind(this, 'choices'));
        // $('.btn.goto-factors').click({screen: 'factors'}, this.gotoScreen.bind(this));
    }

    // SCREEN TRANSITION
    // ----------------------------------------------------

    // Go to the given screen, handling all the details
    //
    gotoScreen(screen) {
        // var screen = event.data.screen;
        console.log("gotoScreen:", screen);
        this.recordInputsFromActiveScreen();
        // make next screen active
        this.makeActiveScreen(screen);
        // add input fields
        this.addInputFieldsOfActive();
        // unlock navbar
        this.unlockNavOfActive();
        // TODO: do text replacements
        this.replaceTextInActive();
        // populate input fields with slight delay
        // setTimeout(this.populateInputsOfActive.bind(this), 200);
        this.populateInputsOfActive();
        // TODO: do nec calculations
    }

    // show screen
    //    valid screens: decision, choices, choices-edit, 
    //      factors, factors-edit, rate, results, fudge
    makeActiveScreen(screen) {
        console.log("makeActiveScreen: " + screen);
        // turn off all screens but the one we are selecting
        this.showNothingBut(screen);
        this.updateActiveNav(screen);
        this.activeScreen = screen;
        this.unlockedScreen = screen;
        this.sizeImage(screen);
    }

    // disable all the screens but the selected one
    //
    showNothingBut(screen) {
        // make all screens hidden
        $(".screen").addClass("hidden");
        // unhide the one we want
        $(".screen." + screen).removeClass("hidden");
    }

    // Make current screen "active" in navbar
    //
    updateActiveNav(screen) {
        // make all screens hidden
        $(".navbar .nav-item").removeClass("active");
        // unhide the one we want
        $(".navbar .nav-item." + screen).addClass("active");
    }

    // Unlock navbar elements as we move from screen to screen
    //
    unlockNavOfActive() {
        var elStr = ".nav-item." + this.activeScreen + " .nav-link";
        $(elStr).removeClass("disabled");
    }

    // replace decorative text as we move through menus
    //
    replaceTextInActive() {
        console.log("Replacing text on screen", this.activeScreen);
        $(".madlib.decision").text(this.decision.decision);
    }

    // INPUT FIELDS
    // ----------------------------------------------------

    // Record all the values from input fiels in current screen
    //
    recordInputsFromActiveScreen() {
        console.log("process active screen (which is " + this.activeScreen + ")");
        // TODO: validation checks
        // get input from the fields on this screen
        var fields = this.getInputsFromActive();
        //
        // store data
        //
        //  store decision if it is in the field data
        if ('decision' in fields) {
            console.log("We found field 'decision' and are storing it");
            this.decision.decision = fields.decision;
        }
        //
        // Regarding recording arrays of things, choices and factors...
        // On one hand, we want to record any values excluding blanks between them,
        // but on the other hand, we want to zero out values that have been removed
        //
        //  store choices if they are in the field data=
        var fieldCount = 0;
        var fieldFound = false;
        for (var i=0; i<10; i++) {
            var fieldName = 'choice-' + i;
            // if this field matches and we have a field value, we record it
            if (fieldName in fields && fields[fieldName]) {
                fieldFound = true;
                this.decision.choices[fieldCount] = ({
                    text: fields[fieldName]
                });
                console.log("We found field 'choice' and are storing it");
                fieldCount++;
            }
        }
        if (fieldFound) {
            // any other values in the record should be removed
            this.decision.choices.splice(fieldCount, this.decision.choices.length - fieldCount);
        }
        //  store factors if they are in the field data
        var fieldCount = 0;
        var fieldFound = false;
        for (var i=0; i<10; i++) {
            var fieldName = 'factor-' + i;
            // if this field matches and we have a field value, we record it
            if (fieldName in fields && fields[fieldName]) {
                fieldFound = true;
                this.decision.factors[fieldCount] = ({
                    text: fields[fieldName]
                });
                console.log("We found field 'factor' and are storing it");
                fieldCount++;
            }
        }
        if (fieldFound) {
            // any other values in the record should be removed
            this.decision.factors.splice(fieldCount, this.decision.factors.length - fieldCount);
        }
    }

    // Get input values from active screen and return object
    //
    getInputsFromActive() {
        var fields = {};
        // select active screen element
        var activeEl = $(".main." + this.activeScreen + " .inputs");
        // find all inputs on active screen element
        var inputsEl = activeEl.find("input, textarea, select");
        // itereate through the inputs
        inputsEl.each((index, element) => {
            var inputType = element.tagName.toUpperCase() === "INPUT" && element.type.toUpperCase();
            // exclude buttons, making it either an input, textarea, or select field
            if (inputType !== "BUTTON" && inputType !== "SUBMIT") {
                // add value to object
                fields[element.name] = this.sanitize($(element).val());
            }
        });
        return fields;
    }

    // Sanitize user input to prevent XSS
    //
    // courtesy of SO2794137
    sanitize(string) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            "/": '&#x2F;',
        };
        const reg = /[&<>"'/]/ig;
        return string.replace(reg, (match)=>(map[match]));
    }

    // Add necessary input fields in active screen
    //
    addInputFieldsOfActive() {
        // select active input field element
        var inputEl = $(".main." + this.activeScreen + " .form-fields");
        if (this.activeScreen !== "decision") {
            // remove all existing form fields
            inputEl.html('');
            if (this.activeScreen == "choices") {
                for (var i=0; i< Math.max(DEFAULT['choices'], this.decision['choices'].length); i++) {
                    this.addInputField('choices');
                }
            }
            else if (this.activeScreen == "factors") {
                for (var i=0; i< Math.max(DEFAULT['factors'], this.decision['factors'].length); i++) {
                    this.addInputField('factors');
                } 
            }
            else if (this.activeScreen == "ratefactors") {
                for (var i=0; i< this.decision['factors'].length; i++) {
                    this.addInputField('ratefactors');
                } 
            }
            else if (this.activeScreen == "ratechoices") {

            }   
        }
        console.log("Activating infobuttons");
        // disable all but first info box
        inputEl.find(".btn.info:not(:first)").css('display', 'none');
        // activate them 
        inputEl.find(".btn.info:first").popover({
          trigger: 'focus'
        });
    }

    // Append a new input field in .form-fields element of given screen
    //
    addInputField(screen) {
        // select active input field element
        var inputEl = $(".main." + screen + " .form-fields");
        var count = inputEl.find(".control-group").length;
        if (count < 10) {
            var newEl = this.globalReplacePatterns(this.templates[screen], {
                '%%num%%': count,
                '%%pub-num%%': count + 1
            });
            if (screen == "ratefactors") {
                newEl = this.globalReplacePatterns(newEl, {
                    '%%factor%%': this.decision["factors"][count].text
                });
            }
            // console.log("generated element:" + newEl);
            inputEl.append(newEl);
        }
    }

    // Replace given strings in given template globally
    //
    globalReplacePatterns(text, patternObj) {
        for (var key of Object.keys(patternObj)) {
            // console.log(`replace ${key} with ${patternObj[key]}`);
            var re = new RegExp(key, "g");
            text = text.replace(re, patternObj[key]);
        }
        return text;
    }

    // populate the values for all the input fields on active screen
    //
    populateInputsOfActive() {
        console.log("Populating input fields of screen " + this.activeScreen);
        // select active screen element
        var activeEl = $(".main." + this.activeScreen + " .inputs");
        // find all inputs on active screen element
        var inputsEl = activeEl.find("input, textarea, select");
        // itereate through the inputs
        inputsEl.each((index, element) => {
            var inputType = element.tagName.toUpperCase() === "INPUT" && element.type.toUpperCase();
            // exclude buttons, making it either an input, textarea, or select field
            if (inputType !== "BUTTON" && inputType !== "SUBMIT") {
                if (element.name == "decision") {
                    $(element).val(this.decision.decision);
                }
                // choices: look for matching values and populate input fields
                for (var i=0; i<10; i++) {
                    var field = "choice-" + i;
                    // if this field matches, 
                    if (element.name == field) {
                        // first we blank the field (cuz we might be reordering)
                        $(element).val("");
                        // if we have a recorded value, we fill it
                        if (this.decision.choices[i]) {
                            $(element).val(this.decision.choices[i].text);
                        }
                    }
                }
                // factors: look for matching values and populate input fields
                for (var i=0; i<10; i++) {
                    var field = "factors-" + i;
                    // if this field matches, 
                    if (element.name == field) {
                        // first we blank the field (cuz we might be reordering)
                        $(element).val("");
                        // if we have a recorded value, we fill it
                        if (this.decision.factors[i]) {
                            $(element).val(this.decision.factors[i].text);
                        }
                    }
                }
            }
        });           
    }

    activateInfoButtonOnActive() {
        $(".main." + this.activeScreen + ".info").popover('toggleEnabled');
    }

    sizeImage(screen) {
        if (screen == "decision" || screen == "results") {
            $(".main-image").removeClass("smaller");
        }
        else {
            $(".main-image").addClass("smaller");
        }
    }

}

//=========================================================
//
// Decision Maker
//
//=========================================================

// Class: DecisionMaker
    // Set up decision (decision)
    // Get type of decision from user (decision)
class DecisionMaker {
    constructor() {
        // create decision, a string
        this.decision = '';
        // create choices, an array of choice objects: {choice: "text", weight: num}
        this.choices = [];
        // create factors, an array of factor objects: {factor: "text", weight: num}
        this.factors = [];
        // instantiate a new Screens class, 
        //  passing a ref to this decision obj so it can be accesssed
        this.screens = new Screens(this);
    }
}

var dm = new DecisionMaker();

// }) // end of ready
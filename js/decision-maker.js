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

const DEFAULT = {
    choices: 3,
    factors: 3
};
const TEMPLATES = {
    choices: "templates/choice.html",
    factors: "templates/factor.html",
    ratefactors: "templates/ratefactor.html",
    ratechoices: "templates/ratechoice.html",
    ratechoicespre: "templates/ratechoice-pre.html",
    results: "templates/result.html",
    resultspre: "templates/result-pre.html"
}

const COMMENTS = {
    5: "a very narrow margin",
    10: "a narrow margin", 
    25: "a decent margin",
    50: "a pretty wide margin",
    100: "a huge margin"
}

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
    constructor(dm) {
        this.screenList = ["decision", "choices", "ratechoices", 
            "factors", "ratefactors", "results"];
        this.activeScreen = "decision";
        this.unlockedScreen = "";
        this.dm = dm;
        this.data = dm.data;   // store decision object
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
        for (const [key, value] of Object.entries(TEMPLATES)) {
          this.getTemplate(value, key);
        }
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
        // do nec calculations
        if (screen == "results") {
            this.dm.calculateResults()
        }
        // add input fields
        this.addInputFieldsOfActive();
        // unlock navbar
        this.unlockNavOfActive();
        // do text replacements
        this.replaceTextInActive();
        // populate input fields with slight delay
        // setTimeout(this.populateInputsOfActive.bind(this), 200);
        this.populateInputsOfActive();
    }

    // show screen
    //    valid screens: decision, choices, choices-edit, 
    //      factors, factors-edit, rate, results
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
        $(".madlib.decision").text(this.data.decision);
    }

    // INPUT FIELDS
    // ----------------------------------------------------

    // Record all the values from input fiels in current screen
    //
    recordInputsFromActiveScreen() {
        console.log("process active screen (which is " + this.activeScreen + ")");
        // TODO: validation checks
        // snatch all the input from any fields we find on this screen, return an obj
        var fieldsObj = this.getInputsFromActive();
        // // set flags to tell if we already have recorded data
        // var haveFactorData = this.data.factors.length;
        // var haveChoiceData = this.data.choices.length;
        // set flags to tell if we modified data
        var factorFlag = false;
        var choiceFlag = false;
        // iterate through the input fields we received (including blanks)
        for (var fieldName of Object.keys(fieldsObj)) {
            // if the field is decision (blank won't pass validation)
            if (fieldName == "decision") {
                // store it 
                this.data.decision = fieldsObj.decision;
            }
            // if the field is ratefactors (blank won't pass validation)
            else if (fieldName.startsWith('ratefactor')) {
                // get factor index from field format like ratefactor-5
                var fIndex = parseInt(fieldName.split('-')[1]);
                // store it in object using index
                this.data.factors[fIndex].weight = parseInt(fieldsObj[fieldName]);
            }
            // if the field is ratechoice (blank won't pass validation)
            else if (fieldName.startsWith('ratechoice')) {
                // get factor-index and choice-index from field format like ratechoice-5-3
                var cIndex = parseInt(fieldName.split('-')[1]);
                var fIndex = parseInt(fieldName.split('-')[2]);
                // store it in object using index
                this.data.choices[cIndex].weights[fIndex] = parseInt(fieldsObj[fieldName]);
            }
            // if the field is factor
            else if (fieldName.startsWith('factor')) {
                // get factor-index from field format like factor-5
                var cIndex = parseInt(fieldName.split('-')[1]);
                // if a recorded value exists
                if (typeof this.data.factors[cIndex] !== 'undefined') {
                    // update the values (blanks or non-blanks)
                    this.data.factors[cIndex].text = fieldsObj[fieldName];
                }
                // if no recorded value exists for this index
                else {
                    // we create new storage objects in the array (blanks or non-blanks)
                    this.data.factors.push({
                        text: fieldsObj[fieldName],
                        weight: 0
                    });
                }
                factorFlag = true;
            }
            // if the field is choice
            else if (fieldName.startsWith('choice')) {
                // console.log("data 251:", this.data);
                // get choice-index from field format like choice-5
                var cIndex = parseInt(fieldName.split('-')[1]);
                // if a recorded value exists
                if (typeof this.data.choices[cIndex] !== 'undefined') {
                    // update the values (blanks or non-blanks)
                    this.data.choices[cIndex].text = fieldsObj[fieldName];
                }
                // if no recorded value exists for this index
                else {
                    // we create new storage objects in the array (blanks or non-blanks)
                    this.data.choices.push({
                        text: fieldsObj[fieldName],
                        weights: []
                    });
                }
                choiceFlag = true;
            }
        }
        // console.log("factorFlag", factorFlag);
        // console.log("choiceFlag", choiceFlag);
        // if we changed factors
        if (factorFlag) {
            // iterate through the stored values (from back to front)
            for (fIndex=this.data.factors.length-1; fIndex>=0; fIndex--) {
                // delete any blank elements from array
                if (this.data.factors[fIndex].text === "") {
                    this.data.factors.splice(fIndex, 1);
                    // we also have to remove matching rating in choices.weights
                    for (cIndex=this.data.choices.length-1; cIndex>=0; cIndex--) {
                        this.data.choices[cIndex].weights.splice(fIndex, 1);
                    }
                }      
            }
        }
        // if we changed choices
        if (choiceFlag) {
            // iterate through the stored values (from back to front)
            for (cIndex=this.data.choices.length-1; cIndex>=0; cIndex--) {
                // delete any blank elements from array
                if (this.data.choices[cIndex].text === "") {
                    this.data.choices.splice(cIndex, 1);
                }
                // this doesn't effect choices
            }
        }
    }

    // Get input values from active screen (including blanks) and return object
    //
    getInputsFromActive() {
        var fieldsObj = {};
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
                fieldsObj[element.name] = this.sanitize($(element).val());
            }
        });
        return fieldsObj;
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
                for (var i=0; i< Math.max(DEFAULT.choices, this.data.choices.length); i++) {
                    this.addInputField('choices');
                }
            }
            else if (this.activeScreen == "factors") {
                for (var i=0; i< Math.max(DEFAULT.factors, this.data.factors.length); i++) {
                    this.addInputField('factors');
                } 
            }
            else if (this.activeScreen == "ratefactors") {
                for (var i=0; i< this.data.factors.length; i++) {
                    this.addInputField('ratefactors');
                } 
            }
            else if (this.activeScreen == "ratechoices") {
                for (var fIndex=0; fIndex< this.data.factors.length; fIndex++) {
                    // Add factor header "Considering ONLY %%factor%%, rate the following"
                    this.addInputHeader('ratechoices', 'ratechoicespre', fIndex);
                    for (var cIndex=0; cIndex< this.data.choices.length; cIndex++) {
                        this.addInputField('ratechoices', cIndex, fIndex);
                    }
                    // TODO: Add factor footer
                } 
            }  
            else if (this.activeScreen == "results") {
                // copy choices array
                var sortedArray = this.data.choices.slice();
                // sort choices DESC by result
                sortedArray.sort((a, b) => (a.result < b.result) ? 1 : -1);
                // console.log("sortedArray", sortedArray);
                // add array to data
                this.data.resultsSorted = sortedArray;
                // Add results header "Choice | Score | Rank"
                this.addInputHeader('results', 'resultspre');
                // display results
                for (var cIndex=0; cIndex< this.data.resultsSorted.length; cIndex++) {
                    this.addInputField('results', cIndex);
                }
            } 
            console.log("Activating infobuttons");
            // disable all but first info box
            inputEl.find(".btn.info:first()").removeClass("hidden");
        }
        // activate buttons for everyone
        inputEl.find(".btn.info").popover({
                trigger: 'focus'
        });
    }

    // Append a new input field in .form-fields element of given screen
    //
    addInputField(screen, count1, count2) {
        console.log("Count1:", count1, "Count2:", count2);
        // select active input field element
        var inputEl = $(".main." + screen + " .form-fields");
        // if we aren't passed count1, we count the elements  
        if (typeof(count1) == "undefined") {
            var count1 = inputEl.find(".control-group").length;
        }
        if (count1 < 10) {
            var newHTML = this.globalReplacePatterns(this.templates[screen], {
                '%%pub-num%%': count1 + 1,
                '%%num%%': count1
            });
            if (screen == "ratefactors") {
                newHTML = this.globalReplacePatterns(newHTML, {
                    '%%factor%%': this.data.factors[count1].text
                });
            }
            if (screen == "ratechoices") {
                newHTML = this.globalReplacePatterns(newHTML, {
                    '%%cnum%%': count1,
                    '%%fnum%%': count2,
                    '%%choice%%': this.data.choices[count1].text
                });
            }
            if (screen == "results") {
                newHTML = this.globalReplacePatterns(newHTML, {
                    '%%choice%%': this.data.resultsSorted[count1].text,
                    '%%percent%%': Math.round(this.data.resultsSorted[count1].percent).toString(),
                    '%%rank%%': (count1 + 1).toString()
                });
                console.log("record:", this.data.resultsSorted[count1]);
            }
            // console.log("generated element:" + newHTML);
            var newEl = inputEl.append(newHTML);
            // disable all but first info box
            if (count1 == 0) {
                console.log("Activating infobuttons");
                newEl.find(".btn.info").removeClass("hidden");
                newEl.find(".btn.info").popover({
                  trigger: 'focus'
                });
            }
        }
    }

    addInputHeader(screen, template, count1) {
        // select active input field element
        var inputEl = $(".main." + screen + " .form-fields");
        if (template == "ratechoicespre") {
            var newEl = this.globalReplacePatterns(this.templates[template], {
                '%%factor%%': this.data.factors[count1].text
            });
        } 
        else if (template == "resultspre") {
            var margin = Math.round(this.data.resultsSorted[0].percent - 
                    this.data.resultsSorted[1].percent);
            var comment = '';
            for (const [key, value] of Object.entries(COMMENTS).reverse()) {
                if (margin<=key) {
                    comment = value;
                }
            }
            var newEl = this.globalReplacePatterns(this.templates[template], {
                '%%top-choice%%': this.data.resultsSorted[0].text,
                '%%margin%%': margin,
                '%%comment%%': comment
            });
        }
        // console.log("generated element:" + newEl);
        inputEl.append(newEl);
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
        var screen = this.activeScreen;
        console.log("Populating input fields of screen " + screen);
        // select active screen element
        var activeEl = $(".main." + screen + " .inputs");
        // find all inputs on active screen element
        var inputsEl = activeEl.find("input, textarea, select");
        // itereate through the inputs
        inputsEl.each((index, element) => {
            var inputType = element.tagName.toUpperCase() === "INPUT" && element.type.toUpperCase();
            // exclude buttons, making it either an input, textarea, or select field
            if (inputType !== "BUTTON" && inputType !== "SUBMIT") {
                if (element.name == "decision") {
                    $(element).val(this.data.decision);
                }
                // choices: look for matching values and populate input fields
                if (screen == "choices") {
                    if (element.name.split('-')[0] == "choice") {
                        // get index from fieldname
                        var cIndex = element.name.split('-')[1];
                        // first we blank the field (cuz we might be reordering)
                        $(element).val("");
                        if (this.data.choices[cIndex]) {
                            $(element).val(this.data.choices[cIndex].text);
                        }
                    }
                }
                // factors: look for matching values and populate input fields
                if (screen == "factors") {
                    if (element.name.split('-')[0] == "factor") {
                        // get index from fieldname
                        var fIndex = element.name.split('-')[1];
                        // first we blank the field (cuz we might be reordering)
                        $(element).val("");
                        if (this.data.factors[fIndex]) {
                            $(element).val(this.data.factors[fIndex].text);
                        }
                    }
                }
                // ratefactors: look for matching values and populate input fields
                if (screen == "ratefactors") {
                    if (element.name.split('-')[0] == "ratefactor") {
                        // get index from fieldname
                        var fIndex = element.name.split('-')[1];
                        // first we blank the field (cuz we might be reordering)
                        $(element).val("");
                        if (this.data.factors[fIndex].weight) {
                            $(element).val(this.data.factors[fIndex].weight);
                        }
                    }
                }
                // ratechoices: look for matching values and populate input fields
                if (screen == "ratechoices") {
                    var fieldBreakDown = element.name.split('-');
                    if (fieldBreakDown[0] == "ratechoice") {
                        // get index from fieldname
                        var cIndex = fieldBreakDown[1];
                        var fIndex = fieldBreakDown[2];
                        // first we blank the field (cuz we might be reordering)
                        $(element).val("");
                        if (this.data.choices[cIndex].weights[fIndex]) {
                            $(element).val(this.data.choices[cIndex].weights[fIndex]);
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
        // create data object
        this.data = {
            // create decision, a string
            decision: '',
            // create factors, an array of factor objects
            //      Format: {text: "factor", weight: num}
            factors: [],
            // create choices, an array of choice objects
            //      Format: {text: "choice", weight: [num, num], result: num, percent: num}
            choices: [],
            // create a place to copy results and sort them
            resultsSorted: []
            
        };
        // instantiate a new Screens class, 
        //  passing a ref to this decision obj so it can be accesssed
        this.screens = new Screens(this);
    }

    calculateResults() {
        for (var cIndex=0; cIndex<this.data.choices.length; cIndex++) {
            // given a set {x1, x2, ... xn} with weights {w1, w2, ... wn}
            // result = (x1*w1 + x2*w2 + ... + xn*wn) / (w1 + w2 + ... + wn)
            var sumOfProducts = 0;
            var sumOfFactorWeights = 0;
            for (var fIndex=0; fIndex<this.data.factors.length; fIndex++) {               
                sumOfProducts += this.data.choices[cIndex].weights[fIndex] * 
                        this.data.factors[fIndex].weight;
                sumOfFactorWeights += this.data.factors[fIndex].weight;
            }
            this.data.choices[cIndex].result = sumOfProducts / sumOfFactorWeights;
        }
        // get max weight so we can normalize values
        var maxWeight = Math.max.apply(Math, this.data.choices.map(function(o) { return o.result; }));
        // normalize values as percent
        for (var cIndex=0; cIndex<this.data.choices.length; cIndex++) {
            this.data.choices[cIndex].percent = this.data.choices[cIndex].result / maxWeight * 100;
        }
        // use this presenting, but not in place
        // this.data.choices.sort((a, b) => (a.result > b.result) ? -1 : 1);
    }
}

var dm = new DecisionMaker();

// }) // end of ready
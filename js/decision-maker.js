// dm.js
// Descion-maker tool
//
// Author: Wes Modes <wmodes@gmail.com>
// Date: 19 Nov 2019
// License: MIT

// Setup
    // Setup menu


// The decision
    // Set up decision (decision)
    // Get type of decision from user (decision)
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

//
// SCREENS
//

class Screens {
    constructor(name, level) {
        this.makeActiveScreen("decision");
    }

    showNothingBut(screen) {
        $(".screen").addClass("hidden");
        $(screen).removeClass("hidden");
    }

    makeActiveNav(nav) {
        $(".nav-item").removeClass("active");
        $(nav).addClass("active");
        $(nav + " .nav-link").addClass("disabled");
    }

    navUpTo(nav) {
        var navs = []
    }

    // show screen
    //    valid screens: decision, choices, choices-edit, 
    //      factors, factors-edit, results, results-edit
    makeActiveScreen(screen) {
        // turn off all screens but the one we are selecting
        this.showNothingBut(".main-" + screen);
        // though the screens are different,
        // we don't differentiate in the navbar
        screen = screen.replace("-edit", "");
        this.makeActiveNav("." + screen);
        this.active = screen;
    }
}

class DecisionMaker {
    constructor() {
        this.screens = new Screens();
    }
}

var dm = new DecisionMaker();

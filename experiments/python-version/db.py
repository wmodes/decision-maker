#!/usr/bin/python
# -*- coding: iso-8859-15 -*-
"""dm.py: A decision-maker tool - console based version."""
__author__      = "Wes Modes (wmodes@gmail.com)"
__copyright__   = "2017, MIT"


import os
import sys
from time import time, sleep, strftime
import textwrap


# text bidness
#   we spend a bit of effort to make sure that things print nicely
#

def get_scr_size():
    """Get row and column size of currently running terminal and return as (row, col) tuple"""
    rows, cols = os.popen('stty size', 'r').read().split()
    # these come as strings so we cast them to int
    return (int(rows), int(cols))

def nicely(text, left_indent=0, right_indent=0, format="left"):
    """Return a paragraph of text, breaking it nicely at the margins. 
    With optional arguments, you can indent the left or right margins or center the text."""
    # get row and column size of currently running terminal
    max_rows, max_cols = get_scr_size()
    if (max_cols > text_width):
        left_margin = (max_cols - text_width) / 2
        right_margin = left_margin
    else:
        left_margin = 0
        right_margin = 0
    # here's a string of spaces to help indent our text
    indent_str = ' ' * (left_indent + left_margin)
    # now subtract left and right margins from text width
    cols = max_cols - left_margin - right_margin - left_indent - right_indent
    # Multiple whitespace will just mess stuff up.
    # Here we use the 're' module for regular expressions to substitute multiple
    # remove whitespace on first line and at end
    text =  text.strip() + " "
    # remove whitespace before and after each newline
    text =  re.sub('[ \t]*\n[ \t]*', '\n', text)
    # Now we use the 'textwrap' module which nicely wraps things at n columns
    text = textwrap.fill(text, cols)
    if (str(format).lower() == "center"):
        # create string for format() command to center: '{:^80}' = center in 80 cols
        fmt = '{:^'+str(cols)+'}'
        # this is some tricky shit that will center the text on each line
        text = '\n'.join(fmt.format(s) for s in text.split('\n'))
    elif (str(format).lower() == "right"):
        # create string for format() command to right justify: '{:>80}' = right justfy in 80 cols
        fmt = '{:>'+str(cols)+'}'
        # more tricky shit that will right justify the text on each line
        text = '\n'.join(fmt.format(s) for s in text.split('\n'))        
    # add spaces before first line
    text = re.sub('^', indent_str, text)
    # add spaces after each newline
    text = re.sub('\n', '\n' + indent_str, text)
    # if there are spaces at the end, remove them
    text = text.rstrip()
    return text

def indent(text):
    """ Indent string and print nicely()"""
    left_indent = text_indent
    right_indent = text_indent
    # pass all arguments (including left_indent & right_indent) to nicely() and return results
    return nicely(**locals())

def left(text, left_indent=0, right_indent=0):
    """Left justify string and print nicely()"""
    format = "left"
    # pass all arguments (including format) to nicely() and return results
    return nicely(**locals())

def center(text, left_indent=0, right_indent=0):
    """Center string and print nicely()"""
    format = "center"
    # pass all arguments (including format) to nicely() and return results
    return nicely(**locals())

def right(text, left_indent=0, right_indent=0):
    """Right justify string and print nicely()"""
    format = "right"
    # pass all arguments (including format) to nicely() and return results
    return nicely(**locals())

def get_choice(string, list):
    """Present enumerated choices, and allow user to select one"""
    for i in range(len(list)):
        print indent(str(i+1) + ". " + list[i])
    print nicely(string),
    return raw_input('')

#
# Stuff specific to decision-maker
#

def explain_process():
    """Explain what is going to happen in the program """
    pass

def get_decision():
    """Ask what the decision is going to be about"""
    pass

def get_the_choices():
    """Get the choices we are considering"""
    pass

def give_criteria_tips():
    """Give some tips about choosing criteria"""
    pass

def get_the_criteria():
    """Get the criteria we are going to consider"""
    pass

def rate_each_criteria():
    """Rate the importance of each criteria"""
    pass

def rate_choices():
    """Rate each choice with regard to criteria"""
    pass

def calculate results():
    """Calculate the results based on the numbers"""
    pass

def present_results():
    """Present the results of our calculations"""
    pass

def edit_stuff():
    """Allow the user to edit all the choices, criteria, and ratings"""
    pass





#
# our main loop
#

# note that most of the work is done by functions above
def main():
    # explain process
    explain_process()
    # ask what the decision is
    get_decision()
    # ask what the choices are
    get_the_choices()
    # give tips RE criteria
    give_criteria_tips()
    # ask what the criteria are
    get_the_criteria()
    # ask to rate each criteria
    rate_each_criteria()
    # ask to rate choices according to criteria
    rate_choices()
    while True:
        # present results
        present_results()
        # edit the stuff
        edit_stuff()

# 
if __name__=='__main__':
    try:     
        # Enter the main loop
        main()
    except Exception as e: 
        print ""
        print str(e)
    except:
        print ""
        print "Exiting."
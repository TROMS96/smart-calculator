%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include "calc.tab.h"

extern int yyerror(const char *s);
%}

%option noyywrap
%option nounput
%option noinput

%%

[ \t]+                  ;   /* skip whitespace */

[0-9]+\.[0-9]+([eE][+-]?[0-9]+)?  {
                            yylval.dval = atof(yytext);
                            return NUMBER;
                        }

[0-9]+([eE][+-]?[0-9]+)? {
                            yylval.dval = atof(yytext);
                            return NUMBER;
                        }

"pi"|"PI"               { yylval.dval = M_PI; return NUMBER; }
"e"|"E"                 { yylval.dval = M_E;  return NUMBER; }

"sin"                   { return SIN; }
"cos"                   { return COS; }
"tan"                   { return TAN; }
"asin"|"arcsin"         { return ASIN; }
"acos"|"arccos"         { return ACOS; }
"atan"|"arctan"         { return ATAN; }
"sinh"                  { return SINH; }
"cosh"                  { return COSH; }
"tanh"                  { return TANH; }
"exp"                   { return EXP; }
"log"|"ln"              { return LOG; }
"log10"                 { return LOG10; }
"sqrt"                  { return SQRT; }
"abs"|"fabs"            { return ABS; }
"ceil"                  { return CEIL; }
"floor"                 { return FLOOR; }
"pow"                   { return POW; }

[a-zA-Z_][a-zA-Z0-9_]*  {
                            yylval.sval = strdup(yytext);
                            return IDENT;
                        }

"+"                     { return '+'; }
"-"                     { return '-'; }
"*"                     { return '*'; }
"/"                     { return '/'; }
"%"                     { return '%'; }
"^"|"**"                { return '^'; }
"="                     { return '='; }
"("                     { return '('; }
")"                     { return ')'; }
","                     { return ','; }
"\n"                    { return '\n'; }

.                       {
                            fprintf(stderr, "Unknown character: %s\n", yytext);
                            return yytext[0];
                        }

%%

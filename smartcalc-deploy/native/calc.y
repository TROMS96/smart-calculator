%{
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <ctype.h>

/* Symbol table for variables */
#define MAX_VARS 256
typedef struct {
    char *name;
    double value;
} Var;

static Var vars[MAX_VARS];
static int nvars = 0;

double get_var(const char *name) {
    for (int i = 0; i < nvars; i++) {
        if (strcmp(vars[i].name, name) == 0)
            return vars[i].value;
    }
    fprintf(stderr, "Undefined variable: %s (using 0)\n", name);
    return 0.0;
}

void set_var(const char *name, double val) {
    for (int i = 0; i < nvars; i++) {
        if (strcmp(vars[i].name, name) == 0) {
            vars[i].value = val;
            return;
        }
    }
    if (nvars < MAX_VARS) {
        vars[nvars].name = strdup(name);
        vars[nvars].value = val;
        nvars++;
    } else {
        fprintf(stderr, "Symbol table full\n");
    }
}

int yylex(void);
int yyerror(const char *s);
%}

%union {
    double dval;
    char  *sval;
}

%token <dval> NUMBER
%token <sval> IDENT
%token SIN COS TAN ASIN ACOS ATAN SINH COSH TANH
%token EXP LOG LOG10 SQRT ABS CEIL FLOOR POW

%type <dval> expr term factor primary func_call

%left  '+' '-'
%left  '*' '/' '%'
%right '^'
%right UMINUS

%%

input:
      /* empty */
    | input line
    ;

line:
      '\n'
    | expr '\n'           { printf("= %.15g\n", $1); }
    | IDENT '=' expr '\n' { set_var($1, $3); printf("%s = %.15g\n", $1, $3); free($1); }
    | error '\n'          { yyerrok; }
    ;

expr:
      expr '+' term       { $$ = $1 + $3; }
    | expr '-' term       { $$ = $1 - $3; }
    | term
    ;

term:
      term '*' factor     { $$ = $1 * $3; }
    | term '/' factor     {
                            if ($3 == 0.0) {
                                yyerror("division by zero");
                                $$ = 0.0;
                            } else {
                                $$ = $1 / $3;
                            }
                          }
    | term '%' factor     {
                            if ($3 == 0.0) {
                                yyerror("modulo by zero");
                                $$ = 0.0;
                            } else {
                                $$ = fmod($1, $3);
                            }
                          }
    | factor
    ;

factor:
      factor '^' primary  { $$ = pow($1, $3); }
    | primary
    ;

primary:
      NUMBER
    | IDENT               { $$ = get_var($1); free($1); }
    | '(' expr ')'        { $$ = $2; }
    | '-' primary %prec UMINUS { $$ = -$2; }
    | '+' primary %prec UMINUS { $$ =  $2; }
    | func_call
    ;

func_call:
      SIN   '(' expr ')'  { $$ = sin($3); }
    | COS   '(' expr ')'  { $$ = cos($3); }
    | TAN   '(' expr ')'  { $$ = tan($3); }
    | ASIN  '(' expr ')'  { $$ = asin($3); }
    | ACOS  '(' expr ')'  { $$ = acos($3); }
    | ATAN  '(' expr ')'  { $$ = atan($3); }
    | SINH  '(' expr ')'  { $$ = sinh($3); }
    | COSH  '(' expr ')'  { $$ = cosh($3); }
    | TANH  '(' expr ')'  { $$ = tanh($3); }
    | EXP   '(' expr ')'  { $$ = exp($3); }
    | LOG   '(' expr ')'  {
                            if ($3 <= 0.0) {
                                yyerror("log of non-positive");
                                $$ = 0.0;
                            } else {
                                $$ = log($3);
                            }
                          }
    | LOG10 '(' expr ')'  {
                            if ($3 <= 0.0) {
                                yyerror("log10 of non-positive");
                                $$ = 0.0;
                            } else {
                                $$ = log10($3);
                            }
                          }
    | SQRT  '(' expr ')'  {
                            if ($3 < 0.0) {
                                yyerror("sqrt of negative");
                                $$ = 0.0;
                            } else {
                                $$ = sqrt($3);
                            }
                          }
    | ABS   '(' expr ')'  { $$ = fabs($3); }
    | CEIL  '(' expr ')'  { $$ = ceil($3); }
    | FLOOR '(' expr ')'  { $$ = floor($3); }
    | POW   '(' expr ',' expr ')' { $$ = pow($3, $5); }
    ;

%%

int yyerror(const char *s) {
    fprintf(stderr, "Error: %s\n", s);
    return 0;
}

int main(void) {
    printf("SmartCalc (Flex + Yacc/Bison)\n");
    printf("Scientific calculator with variables\n");
    printf("Examples:  2+3*4   sin(pi/2)   x=10   x^2 + log(x)\n");
    printf("Constants: pi, e\n");
    printf("Functions: sin cos tan asin acos atan sinh cosh tanh\n");
    printf("           exp log ln log10 sqrt abs ceil floor pow\n");
    printf("Enter expressions (Ctrl-D to quit):\n\n");
    return yyparse();
}

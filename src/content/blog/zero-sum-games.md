---
title: "Zero-Sum Games（零和博弈）"
date: 2024-10-01
description: "Notes on two-player zero-sum games, minimax theorem, security strategies, and saddle points."
category: "理论基础"
subcategory: "博弈论"
series: "Game Theory"
lang: "en"
tags:
  - "Minimax"
  - "Zero-Sum"
  - "Nash Equilibrium"
---

> **Overview**: Algorithmic methods for computing Nash equilibria across game classes, Nash's existence theorem, von Neumann's Minimax Theorem for two-player finite zero-sum games, and a worked indifference-equation calculation solving for mixed strategies and game value $V$.

---

## 1. Computation of Nash Equilibria Across Game Classes

The standard method for computing Nash equilibria depends on the game structure (see [Pure Strategy and Mixed Strategy](../pure-strategy-and-mixed-strategy/) for formal definitions):

- **Direct indifference equations** for simple games (two-player, two-action games);
- **Linear programming** for two-player, finite, zero-sum normal-form games;
- **Lemke–Howson algorithm** for two-player, finite, general-sum (bimatrix) normal-form games.

---

## 2. Nash's Theorem and the Minimax Theorem

### 1. Nash's Theorem

Every finite game (finite number of players, finite number of pure strategies) has at least one mixed-strategy Nash equilibrium.

### 2. Minimax Theorem

For every two-person, zero-sum game with finitely many pure strategies, there exist a mixed strategy for each player and a unique **game value** $V$ such that:
- Given player 2's strategy, the best possible expected payoff for player 1 is $V$;
- Given player 1's strategy, the best possible expected payoff for player 2 is $-V$.

The existence portion is a special case (and historical precursor) of Nash's Theorem. It is called **minimax** because each player achieves this value by minimizing the maximum payoff available to the opponent.

---

## 3. Worked Example: Solving a $2 \times 2$ Zero-Sum Game

![image-zero1](/images/posts/image-zero1.png)

Let $x_1$ be the probability that player 1 plays `row 1` (and $1 - x_1$ for `row 2`):
- Player 2's expected payoff when choosing `col 1`: $2 x_1 - 3(1 - x_1) = 5 x_1 - 3$;
- Player 2's expected payoff when choosing `col 2`: $4(1 - x_1) - 3 x_1 = 4 - 7 x_1$.

At a mixed-strategy Nash equilibrium, player 2 must be indifferent between `col 1` and `col 2`:

$$
4 - 7 x_1 = 5 x_1 - 3 \implies 12 x_1 = 7 \implies x_1 = \frac{7}{12}
$$

By symmetry, player 2 also chooses `col 1` with probability $\frac{7}{12}$. Substituting back yields the game value $V = \frac{1}{12}$ for player 1 and $-V = -\frac{1}{12}$ for player 2.

---

## Quick Self-Check

1. **How does equilibrium computation differ between two-player zero-sum and general-sum bimatrix games?** Finite two-player zero-sum games reduce to linear programming, whereas finite two-player general-sum (bimatrix) games use algorithms such as Lemke–Howson.
2. **What does the Minimax Theorem guarantee in a finite two-player zero-sum game?** Both players have optimal mixed strategies attaining a unique value $V$ (for player 1) and $-V$ (for player 2), achieved by minimizing the opponent's maximum payoff.
3. **In the $2 \times 2$ example above, how is $x_1 = \frac{7}{12}$ obtained?** By equating player 2's expected payoffs across `col 1` and `col 2` ($5 x_1 - 3 = 4 - 7 x_1$).

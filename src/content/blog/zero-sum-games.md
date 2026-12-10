---
title: "Zero-Sum Games（零和博弈）"
date: 2024-10-01
description: "Notes on two-player zero-sum games, minimax theorem, security strategies, and saddle points."
series: "Game Theory"
lang: "en"
tags:
  - "Game Theory"
  - "Minimax"
---

including: Zero-Sum Games

Zero-Sum Games（零和博弈）
=====

## Computation of Nash Equilibria of a Game

Depends on the class of games being considered:

- Direct indifference equations for **simple games (two-player two-action games)**
- Linear programming solution for **two-player, finite, zero-sum normal-form games**
- The Lemke–Howson algorithm for **two-player, finite, general-sum (bimatrix) normal-form games**

## Nash's Theorem

Every finite game (finite number of players, finite number of pure strategies) has at least one mixed-strategy Nash equilibrium.

## Minimax Theorem

For every two-person, zero-sum game with finitely many pure strategies, there exist a mixed strategy for each player and a value $V$ such that:

- Given player 2's strategy, the best possible payoff for player 1 is $V$.
- Given player 1's strategy, the best possible payoff for player 2 is $-V$.

The existence of strategies part is a special case of Nash's theorem, and a precursor to it.

It is called "minimax" because each player achieves this value by pursuing a strategy that minimizes the maximum payoff of the other player.

## Computing Nash Equilibria : 2-person, Zero-Sum Games

***Example:***

![image-zero1](/images/posts/image-zero1.png)

Let $x_1$ denote the probability that player 1 plays action `row 1`, then player 1 chooses `row 2` with probability $1-x_1$. The expected payoff that player 2 gets when choosing `col 1` is $2x_1 - 3(1-x_1) = 5x_1 - 3$, and when choosing `col 2` is $4(1-x_1) - 3x_1 = 4 - 7x_1$. At a mixed-strategy Nash equilibrium, player 2 must be indifferent between `col 1` and `col 2`, so $4 - 7x_1 = 5x_1 - 3 \implies 12x_1 = 7 \implies x_1 = \frac{7}{12}$. By symmetry, player 2 also chooses `col 1` with probability $\frac{7}{12}$. Substituting back gives the game value $V = \frac{1}{12}$ for player 1 and $-V = -\frac{1}{12}$ for player 2.

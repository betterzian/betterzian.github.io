---
title: "Repeated Games（重复博弈）"
date: 2024-10-01
description: "Notes on finitely and infinitely repeated games, trigger strategies, and sustaining cooperation over time."
series: "Game Theory"
lang: "en"
tags:
  - "Game Theory"
  - "Folk Theorem"
---

including: Repeated Games

Repeated Games（重复博弈）
=====

A player may repeatedly play the game with the same rival.

A player may be deterred from exploiting his short-term advantage by the "threat" of "punishment" that reduces his long-term payoff.

![image-repeated1](/images/posts/image-repeated1.png)

Suppose that a player adopts the **grim trigger strategy**:

- Choose C so long as the other player chooses C;
- If in any period the rival chooses D, then choose D in every subsequent period.

Then, under the stage-game payoffs above, choosing C is a best response provided the discount factor satisfies $\delta \ge \frac{1}{2}$ (derived below).

## Discount

The reasons for needing to discount future payoffs:

- The game might stop in any round with some probability $1-\delta$.

- Payoffs in the future are worth less due to inflation or because gains received now can be invested.
- In an infinitely repeated game, defining the utility as the undiscounted sum of all periods would make the payoff unbounded.

Given a discount factor $\delta \in (0,1)$, if player $i$ receives stage payoff $u_i(a^t)$ in period $t$, then $\delta^t u_i(a^t)$ is period $t$'s discounted contribution to the total present value. The total discounted utility for an action history $h=(a^0,a^1,a^2,\dots)$ is

$$u_i(h)=\sum^{\infty}_{k=0}\delta^k u_i(a^k)$$

where $a^k=(a^k_1,a^k_2)$ is the action profile of all players at time $k$.

## When will the player deviate?

If players 1 and 2 always choose C, the discounted utility of player 2 is:

$$u_2(h)=\sum^\infty_{t=0}\delta^t u_2(a^t)=2+2\delta+2\delta^2+\dots=\frac{2}{1-\delta}$$

If player 2 adopts a different strategy, there is at least one period in which she chooses D; then player 1 chooses D in every subsequent period, forcing player 2 to choose D forever since D is the unique best response to D. In that case, starting from the period of deviation, player 2's discounted utility is:

$$u_2(h)'=\sum^\infty_{t=0}\delta^t u_2(a^t)=3+\delta+\delta^2+\dots=3+\frac{\delta}{1-\delta}=\frac{3-2\delta}{1-\delta}$$

So player 2 cannot increase her payoff by deviating if and only if $u_2(h)\geq u_2(h)'$, which yields $\delta \geq \frac{1}{2}$.

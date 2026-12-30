---
title: "Repeated Games（重复博弈）"
date: 2024-10-01
description: "Notes on finitely and infinitely repeated games, trigger strategies, and sustaining cooperation over time."
category: "理论基础"
subcategory: "博弈论"
series: "Game Theory"
lang: "en"
tags:
  - "Folk Theorem"
  - "Trigger Strategy"
  - "Discounting"
---

> **Overview**: How repeated interaction with the same rival enables long-term cooperation through punishment threats (grim trigger strategy), discounted present-value payoffs over infinite horizons, and deriving the exact discount-factor threshold $\delta \ge \frac{1}{2}$ that deters unilateral deviation.

---

## 1. Grim Trigger Strategy and Sustained Cooperation

When players repeatedly play the same stage game against the same rival, a player can be deterred from exploiting a short-term advantage by the threat of future punishment that lowers long-term payoff.

![image-repeated1](/images/posts/image-repeated1.png)

Suppose a player adopts the **grim trigger strategy**:
- Choose `C` as long as the rival chooses `C`;
- If in any period the rival chooses `D`, switch to `D` in every subsequent period.

Under the stage-game payoffs above, choosing `C` is a best response provided the discount factor satisfies $\delta \ge \frac{1}{2}$ (derived in Section 3).

---

## 2. Discounted Payoffs Over Infinite Horizons

Future payoffs are discounted for three standard reasons:
- The repeated game may terminate in any round with continuation probability $\delta$ (stopping probability $1 - \delta$);
- Future payoffs are worth less due to inflation or opportunity cost of immediate investment;
- In an infinitely repeated game, an undiscounted sum of stage payoffs diverges.

Given a discount factor $\delta \in (0, 1)$, if player $i$ receives stage payoff $u_i(a^t)$ in period $t$, its present value is $\delta^t u_i(a^t)$. The total discounted utility for action history $h = (a^0, a^1, a^2, \dots)$ is:

$$
u_i(h) = \sum_{k=0}^{\infty} \delta^k u_i(a^k)
$$

where $a^k = (a_1^k, a_2^k)$ is the action profile at period $k$.

---

## 3. Deviation Analysis and Equilibrium Condition

- **Cooperation path**: If players 1 and 2 always play `C`, player 2's discounted utility is:

$$
u_2(h) = \sum_{t=0}^{\infty} \delta^t u_2(a^t) = 2 + 2\delta + 2\delta^2 + \dots = \frac{2}{1 - \delta}
$$

- **One-shot deviation path**: If player 2 deviates to `D` in some period, player 1 plays `D` in every subsequent period, forcing player 2 to play `D` forever as well (`D` is the unique best response to `D`). Measured from the deviation period onward, player 2's discounted utility is:

$$
u_2(h)' = \sum_{t=0}^{\infty} \delta^t u_2(a^t) = 3 + \delta + \delta^2 + \dots = 3 + \frac{\delta}{1 - \delta} = \frac{3 - 2\delta}{1 - \delta}
$$

- **No-deviation condition**: Player 2 cannot gain by deviating if and only if $u_2(h) \ge u_2(h)'$, which simplifies to:

$$
\frac{2}{1 - \delta} \ge \frac{3 - 2\delta}{1 - \delta} \iff \delta \ge \frac{1}{2}
$$

---

## Quick Self-Check

1. **What are the three standard interpretations of the discount factor $\delta \in (0, 1)$?** Continuation probability per round, time value of money / inflation, and mathematical convergence of infinite payoff sums.
2. **How does the grim trigger strategy deter short-term defection?** Any single defection triggers permanent reversion to `(D, D)`, trading a one-period gain (`2 → 3`) for a perpetual future loss (`2 → 1` each period).
3. **Under the stage payoffs above, when is mutual cooperation sustainable?** Whenever players are sufficiently patient: $\delta \ge \frac{1}{2}$.

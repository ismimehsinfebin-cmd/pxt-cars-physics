enum CarModel {
    //% block="Red Sports Car"
    SportsCar,
    //% block="Police Cruiser"
    PoliceCar,
    //% block="Yellow Taxi"
    Taxi,
    //% block="Blue Pickup Truck"
    Truck,
    //% block="Green Formula Racer"
    FormulaCar,
    //% block="Ambulance"
    Ambulance
}
enum LaneChoice {
    //% block="Left"
    Left = 40,
    //% block="Center"
    Center = 80,
    //% block="Right"
    Right = 120
}
enum RoadPickup {
    //% block="Fuel Can"
    Fuel,
    //% block="Repair Wrench"
    Repair,
    //% block="Turbo Coin"
    Coin
}
namespace cars {
    let carAngles: { [id: number]: number } = {};

    function makeImg(rows: string[]): Image {
        let h = rows.length;
        let w = rows[0].length;
        let out = image.create(w, h);
        let hex = "0123456789abcdef";
        for (let y = 0; y < h; y++) {
            for (let x = 0; x < w; x++) {
                let c = hex.indexOf(rows[y].charAt(x));
                if (c > 0) out.setPixel(x, y, c);
            }
        }
        return out;
    }

    function getCarSprite(model: CarModel): Image {
        if (model == CarModel.SportsCar) {
            return makeImg(["..222222..", ".22222222.", "2299999922", "2999999992", "2222222222", "f22222222f", "2299999922", "2222222222", "f22222222f", ".25222252."]);
        } else if (model == CarModel.PoliceCar) {
            return makeImg(["..ffffff..", ".ffffffff.", "ff999999ff", "f99999999f", "f11228811f", "ffffffffff", "f99999999f", "ffffffffff", ".f5ffff5f.", "..ffffff.."]);
        } else if (model == CarModel.Taxi) {
            return makeImg(["..555555..", ".55555555.", "5599999955", "55f1f1f155", "f55555555f", "5599999955", "f55555555f", ".52555525.", "..555555.."]);
        } else if (model == CarModel.FormulaCar) {
            return makeImg(["...7777...", ".77777777.", "ff.7777.ff", "..77ff77..", ".77777777.", "ff.7777.ff", ".77777777.", "...7227..."]);
        } else if (model == CarModel.Ambulance) {
            return makeImg(["..111111..", ".11222211.", "1199999911", "1111221111", "f11222211f", "1111111111", "f11111111f", ".12111121.", "..111111.."]);
        } else {
            return makeImg(["..888888..", ".88888888.", "8899999988", "8888888888", "f88888888f", "88ffffff88", "88ffffff88", "f8ffffff8f", ".82888828.", "..888888.."]);
        }
    }

    //% block=" spawn %model at x %x y %y"
    //% x.defl=80 y.defl=90 blockSetVariable=myCar group="Garage"
    export function spawnPresetCar(model: CarModel, x: number, y: number): Sprite {
        let car = sprites.create(getCarSprite(model), SpriteKind.Player);
        car.setPosition(x, y);
        car.setStayInScreen(true);
        carAngles[car.id] = -90;
        return car;
    }

    //% block=" spawn Player 2 %model at x %x y %y"
    //% x.defl=110 y.defl=90 blockSetVariable=player2Car group="Garage"
    export function spawnPlayer2Car(model: CarModel, x: number, y: number): Sprite {
        let car2 = sprites.create(getCarSprite(model), SpriteKind.Player);
        car2.setPosition(x, y);
        car2.setStayInScreen(true);
        carAngles[car2.id] = -90;
        return car2;
    }

    //% block=" create custom car %img=screen_image_picker"
    //% blockSetVariable=myCar group="Garage"
    export function createCar(img: Image): Sprite {
        let car3 = sprites.create(img, SpriteKind.Player);
        car3.setStayInScreen(true);
        carAngles[car3.id] = -90;
        return car3;
    }

    //% block=" swap %car=variables_get(myCar) paint job to %model"
    //% group="Garage"
    export function swapCarModel(car: Sprite, model: CarModel): void {
        car.setImage(getCarSprite(model));
    }

    //% block=" set %car=variables_get(myCar) ghost mode %on=toggleOnOff"
    //% group="Garage"
    export function setGhostMode(car: Sprite, on: boolean): void {
        car.setFlag(SpriteFlag.Ghost, on);
    }

    //% block=" drive %car=variables_get(myCar) with D-pad at speed %speed"
    //% speed.defl=120 group="Driving & Controls"
    export function driveWithButtons(car: Sprite, speed: number): void {
        controller.moveSprite(car, speed, speed);
    }

    //% block=" drive Player 2 %car=variables_get(player2Car) at speed %speed"
    //% speed.defl=120 group="Driving & Controls"
    export function drivePlayer2Buttons(car: Sprite, speed: number): void {
        controller.player2.moveSprite(car, speed, speed);
    }

    //% block=" enable gas/brake pedals on %car=variables_get(myCar) top speed %speed"
    //% speed.defl=140 group="Driving & Controls"
    export function enablePedalButtons(car: Sprite, speed: number): void {
        game.onUpdate(function () {
            if (carAngles[car.id] == undefined) carAngles[car.id] = -90;
            if (controller.left.isPressed()) carAngles[car.id] -= 4;
            if (controller.right.isPressed()) carAngles[car.id] += 4;
            let s = 0;
            if (controller.A.isPressed() || controller.up.isPressed()) s = speed;
            else if (controller.B.isPressed() || controller.down.isPressed()) s = -speed / 2;
            let rad = (carAngles[car.id] * Math.PI) / 180;
            car.vx = Math.cos(rad) * s;
            car.vy = Math.sin(rad) * s;
        });
    }

    //% block=" snap %car=variables_get(myCar) to %lane lane"
    //% group="Driving & Controls"
    export function snapToLane(car: Sprite, lane: LaneChoice): void {
        car.x = lane;
    }

    //% block=" drive %car=variables_get(myCar) straight at speed %speed"
    //% speed.defl=100 group="Driving & Controls"
    export function driveStraight(car: Sprite, speed: number): void {
        car.vy = -speed;
    }

    //% block=" steer %car=variables_get(myCar) angle by %degrees degrees"
    //% degrees.defl=5 group="Driving & Controls"
    export function steerAngle(car: Sprite, degrees: number): void {
        if (carAngles[car.id] == undefined) carAngles[car.id] = -90;
        carAngles[car.id] += degrees;
    }

    //% block=" accelerate %car=variables_get(myCar) forward at speed %speed"
    //% speed.defl=100 group="Driving & Controls"
    export function accelerateForward(car: Sprite, speed: number): void {
        if (carAngles[car.id] == undefined) carAngles[car.id] = -90;
        let rad2 = (carAngles[car.id] * Math.PI) / 180;
        car.vx = Math.cos(rad2) * speed;
        car.vy = Math.sin(rad2) * speed;
    }

    //% block=" stop %car=variables_get(myCar) brakes"
    //% group="Driving & Controls"
    export function brakeCar(car: Sprite): void {
        car.vx = 0;
        car.vy = 0;
    }

    //% block=" activate nitro boost on %car=variables_get(myCar) for %ms ms"
    //% ms.defl=1000 group="Driving & Controls"
    export function nitroBoost(car: Sprite, ms: number): void {
        car.startEffect(effects.fire, ms);
        let oldVy = car.vy;
        car.vy = oldVy - 100;
        pause(ms);
        car.vy = oldVy;
    }

    //% block=" start scrolling 3-lane highway at speed %speed"
    //% speed.defl=100 group="Road & Track"
    export function startHighway(speed: number): void {
        scene.setBackgroundColor(11);
        let dash = makeImg(["11", "11", "11", "11", "11"]);
        game.onUpdateInterval(250, function () {
            let l1 = sprites.create(dash, SpriteKind.Food);
            l1.setPosition(60, 0); l1.vy = speed; l1.z = -1;
            l1.setFlag(SpriteFlag.AutoDestroy, true); l1.setFlag(SpriteFlag.Ghost, true);
            let l2 = sprites.create(dash, SpriteKind.Food);
            l2.setPosition(100, 0); l2.vy = speed; l2.z = -1;
            l2.setFlag(SpriteFlag.AutoDestroy, true); l2.setFlag(SpriteFlag.Ghost, true);
        });
    }

    //% block=" spawn checkered finish line at speed %speed"
    //% speed.defl=80 group="Road & Track"
    export function spawnFinishLine(speed: number): Sprite {
        let finish = sprites.create(makeImg(["1f1f1f1f1f1f1f1f", "f1f1f1f1f1f1f1f1"]), SpriteKind.Food);
        finish.setPosition(80, 0);
        finish.vy = speed;
        finish.setFlag(SpriteFlag.AutoDestroy, true);
        return finish;
    }
    //% block=" spawn oil slick in %lane lane at speed %speed"
    //% speed.defl=80 group="Road & Track"
    export function spawnOilSlick(lane: LaneChoice, speed: number): Sprite {
        let oil = sprites.create(makeImg([".ffff.", "ffffff", "ffffff", ".ffff."]), SpriteKind.Enemy);
        oil.setPosition(lane, 0);
        oil.vy = speed;
        oil.setFlag(SpriteFlag.AutoDestroy, true);
        return oil;
    }

    //% block=" spin out %car=variables_get(myCar)"
    //% group="Road & Track"
    export function spinOut(car: Sprite): void {
        car.vx = Math.randomRange(-80, 80);
        car.startEffect(effects.trail, 500);
        music.pewPew.play();
    }

    //% block=" spawn traffic %model in %lane lane at speed %speed"
    //% speed.defl=80 group="Traffic & Pickups"
    export function spawnTraffic(model: CarModel, lane: LaneChoice, speed: number): Sprite {
        let traffic = sprites.create(getCarSprite(model), SpriteKind.Enemy);
        traffic.setPosition(lane, 0);
        traffic.vy = speed;
        traffic.setFlag(SpriteFlag.AutoDestroy, true);
        return traffic;
    }

    //% block=" spawn random traffic car at speed %speed"
    //% speed.defl=90 group="Traffic & Pickups"
    export function spawnRandomTraffic(speed: number): Sprite {
        let lanePick = Math.randomRange(0, 2);
        let randomLane = LaneChoice.Center;
        if (lanePick == 0) randomLane = LaneChoice.Left;
        else if (lanePick == 2) randomLane = LaneChoice.Right;
        let traffic2 = sprites.create(getCarSprite(Math.randomRange(0, 5)), SpriteKind.Enemy);
        traffic2.setPosition(randomLane, 0);
        traffic2.vy = speed;
        traffic2.setFlag(SpriteFlag.AutoDestroy, true);
        return traffic2;
    }

    //% block=" spawn %item in %lane lane at speed %speed"
    //% speed.defl=75 group="Traffic & Pickups"
    export function spawnPickup(item: RoadPickup, lane: LaneChoice, speed: number): Sprite {
        let spriteImg = makeImg([".555.", "54445", "54545", "54445", ".555."]);
        if (item == RoadPickup.Fuel) spriteImg = makeImg([".222.", "22f22", "22222", "22222"]);
        else if (item == RoadPickup.Repair) spriteImg = makeImg(["9...9", "99.99", ".999.", "..9.."]);
        let pickup = sprites.create(spriteImg, SpriteKind.Food);
        pickup.setPosition(lane, 0);
        pickup.vy = speed;
        pickup.setFlag(SpriteFlag.AutoDestroy, true);
        return pickup;
    }

    //% block=" spawn police roadblock at speed %speed"
    //% speed.defl=70 group="Traffic & Pickups"
    export function spawnRoadblock(speed: number): void {
        let leftCop = sprites.create(getCarSprite(CarModel.PoliceCar), SpriteKind.Enemy);
        leftCop.setPosition(LaneChoice.Left, 0);
        leftCop.vy = speed;
        leftCop.setFlag(SpriteFlag.AutoDestroy, true);
        let rightCop = sprites.create(getCarSprite(CarModel.PoliceCar), SpriteKind.Enemy);
        rightCop.setPosition(LaneChoice.Right, 0);
        rightCop.vy = speed;
        rightCop.setFlag(SpriteFlag.AutoDestroy, true);
    }

    //% block=" clear all traffic cars"
    //% group="Traffic & Pickups"
    export function clearAllTraffic(): void {
        sprites.destroyAllSpritesOfKind(SpriteKind.Enemy);
    }

    //% block=" honk car horn"
    //% group="Sounds & Effects"
    export function honkHorn(): void {
        music.playTone(330, 120);
        pause(40);
        music.playTone(330, 250);
    }

    //% block=" play police siren"
    //% group="Sounds & Effects"
    export function playSiren(): void {
        music.playTone(659, 250);
        music.playTone(523, 250);
        music.playTone(659, 250);
        music.playTone(523, 250);
    }

    //% block=" rev car engine"
    //% group="Sounds & Effects"
    export function revEngine(): void {
        for (let freq = 110; freq <= 260; freq += 30) {
            music.playTone(freq, 40);
        }
    }

    //% block=" drift %car=variables_get(myCar) with tire smoke"
    //% group="Sounds & Effects"
    export function driftSmoke(car: Sprite): void {
        car.startEffect(effects.trail, 400);
        music.playTone(880, 80);
    }

    //% block=" flash headlights on %car=variables_get(myCar)"
    //% group="Sounds & Effects"
    export function flashHeadlights(car: Sprite): void {
        car.startEffect(effects.halo, 300);
    }

    //% block=" crash %car=variables_get(myCar) with explosion"
    //% group="Sounds & Effects"
    export function crashCar(car: Sprite): void {
        scene.cameraShake(6, 500);
        car.startEffect(effects.ashes, 600);
        music.bigCrash.play();
    }
}

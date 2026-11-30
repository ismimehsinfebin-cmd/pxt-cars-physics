//% color="#e63946" icon="\uf1b9" block="Cars"
namespace cars {
    /**
     * Spawns a new player car sprite
     */
    //% block="create car with image %img=screen_image_picker"
    //% blockSetVariable=myCar
    export function createCar(img: Image): Sprite {
        let car = sprites.create(img, SpriteKind.Player);
        car.setStayInScreen(true);
        return car;
    }

    /**
     * Drives the car forward at a set speed
     */
    //% block="drive %car=variables_get(myCar) at speed %speed"
    //% speed.min=-200 speed.max=200 speed.defl=100
    export function drive(car: Sprite, speed: number): void {
        car.vy = -speed;
    }
}

